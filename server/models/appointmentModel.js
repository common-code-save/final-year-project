const { getPool } = require('../config/database');

class Appointment {
  static _rowToAppointment(row) {
    if (!row) return null;
    const appointment = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      doctor_id: row.doctor_id,
      appointment_date: row.appointment_date,
      status: row.status,
      reason: row.reason,
      notes: row.notes,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    appointment.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return appointment;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToAppointment(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['patient_id', 'doctor_id', 'appointment_date', 'status', 'reason', 'notes'];
    const insertFields = [];
    const insertValues = [];

    for (const field of fields) {
      if (data[field] !== undefined) {
        insertFields.push(field);
        insertValues.push(data[field]);
      }
    }

    const placeholders = insertFields.map(() => '?').join(', ');
    const [result] = await pool.query(
      `INSERT INTO appointments (${insertFields.join(', ')}) VALUES (${placeholders})`,
      insertValues
    );

    return this.findById(result.insertId);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const pool = getPool();
    const fields = Object.keys(updateData);
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = [...Object.values(updateData), id];

    await pool.query(`UPDATE appointments SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const appointment = await this.findById(id);
    if (!appointment) return null;
    await pool.query('DELETE FROM appointments WHERE id = ?', [id]);
    return appointment;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM appointments WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      if (typeof value === 'object' && value !== null) continue;
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }

  static async findByIdPopulated(id) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT a.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone,
             d.id as doctor_table_id, d.user_id as doctor_user_id, d.specialization,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE a.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const appointment = this._rowToAppointment(row);
    appointment.patient_id = {
      _id: row.patient_table_id,
      user_id: {
        _id: row.patient_user_id,
        first_name: row.patient_first_name,
        last_name: row.patient_last_name,
        phone: row.patient_phone
      }
    };
    appointment.doctor_id = {
      _id: row.doctor_table_id,
      specialization: row.specialization,
      user_id: {
        _id: row.doctor_user_id,
        first_name: row.doctor_first_name,
        last_name: row.doctor_last_name
      }
    };
    return appointment;
  }

  static async getAll(page = 1, limit = 10, status = null, date = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (status) {
      whereClause += ' AND a.status = ?';
      values.push(status);
    }
    if (date) {
      whereClause += ' AND DATE(a.appointment_date) = ?';
      values.push(date);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT a.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             d.id as doctor_table_id, d.user_id as doctor_user_id, d.specialization,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ${whereClause}
      ORDER BY a.appointment_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM appointments a ${whereClause}`, values);

    const appointments = rows.map(row => {
      const appt = this._rowToAppointment(row);
      appt.patient_id = {
        _id: row.patient_table_id,
        user_id: {
          _id: row.patient_user_id,
          first_name: row.patient_first_name,
          last_name: row.patient_last_name
        }
      };
      appt.doctor_id = {
        _id: row.doctor_table_id,
        specialization: row.specialization,
        user_id: {
          _id: row.doctor_user_id,
          first_name: row.doctor_first_name,
          last_name: row.doctor_last_name
        }
      };
      return appt;
    });

    return {
      appointments,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId, page = 1, limit = 10, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE a.patient_id = ?';
    const values = [patientId];

    if (status) {
      whereClause += ' AND a.status = ?';
      values.push(status);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT a.*,
             d.id as doctor_table_id, d.user_id as doctor_user_id, d.specialization,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ${whereClause}
      ORDER BY a.appointment_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM appointments a ${whereClause}`, values);

    const appointments = rows.map(row => {
      const appt = this._rowToAppointment(row);
      appt.doctor_id = {
        _id: row.doctor_table_id,
        specialization: row.specialization,
        user_id: {
          _id: row.doctor_user_id,
          first_name: row.doctor_first_name,
          last_name: row.doctor_last_name
        }
      };
      return appt;
    });

    return {
      appointments,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getTodayAppointments(doctorId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT a.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      WHERE a.doctor_id = ? AND DATE(a.appointment_date) = CURDATE()
      ORDER BY a.appointment_date ASC
    `, [doctorId]);

    return rows.map(row => {
      const appt = this._rowToAppointment(row);
      appt.patient_id = {
        _id: row.patient_table_id,
        user_id: {
          _id: row.patient_user_id,
          first_name: row.patient_first_name,
          last_name: row.patient_last_name,
          phone: row.patient_phone
        }
      };
      return appt;
    });
  }

  static async checkDoctorAvailability(doctorId, appointmentDate) {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'",
      [doctorId, appointmentDate]
    );
    return rows[0].count === 0;
  }

  static async getStats(startDate = null, endDate = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (startDate) {
      whereClause += ' AND appointment_date >= ?';
      values.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND appointment_date <= ?';
      values.push(endDate);
    }

    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count FROM appointments ${whereClause} GROUP BY status`,
      values
    );
    const stats = {};
    rows.forEach(r => { stats[r.status] = r.count; });
    return stats;
  }

  static async find(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM appointments WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      if (typeof value === 'object' && value !== null) continue;
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToAppointment(row));
  }
}

module.exports = Appointment;
