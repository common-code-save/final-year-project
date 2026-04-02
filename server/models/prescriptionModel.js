const { getPool } = require('../config/database');

class Prescription {
  static _rowToPrescription(row) {
    if (!row) return null;
    const prescription = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      doctor_id: row.doctor_id,
      appointment_id: row.appointment_id,
      medication_name: row.medication_name,
      dosage: row.dosage,
      frequency: row.frequency,
      duration: row.duration,
      instructions: row.instructions,
      status: row.status,
      prescribed_date: row.prescribed_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    prescription.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return prescription;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM prescriptions WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToPrescription(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['patient_id', 'doctor_id', 'appointment_id', 'medication_name', 'dosage', 'frequency', 'duration', 'instructions', 'status', 'prescribed_date'];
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
      `INSERT INTO prescriptions (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE prescriptions SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const prescription = await this.findById(id);
    if (!prescription) return null;
    await pool.query('DELETE FROM prescriptions WHERE id = ?', [id]);
    return prescription;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM prescriptions WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }

  static async findByIdPopulated(id) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT pr.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE pr.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const prescription = this._rowToPrescription(row);
    prescription.patient_id = {
      _id: row.patient_table_id,
      user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
    };
    prescription.doctor_id = {
      _id: row.doctor_table_id,
      user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
    };
    return prescription;
  }

  static async getAll(page = 1, limit = 10, status = null, patientId = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (status) {
      whereClause += ' AND pr.status = ?';
      values.push(status);
    }
    if (patientId) {
      whereClause += ' AND pr.patient_id = ?';
      values.push(patientId);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT pr.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ${whereClause}
      ORDER BY pr.prescribed_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM prescriptions pr ${whereClause}`, values);

    const prescriptions = rows.map(row => {
      const presc = this._rowToPrescription(row);
      presc.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      presc.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return presc;
    });

    return {
      prescriptions,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId, page = 1, limit = 10, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE pr.patient_id = ?';
    const values = [patientId];

    if (status) {
      whereClause += ' AND pr.status = ?';
      values.push(status);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT pr.*,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions pr
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ${whereClause}
      ORDER BY pr.prescribed_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM prescriptions pr ${whereClause}`, values);

    const prescriptions = rows.map(row => {
      const presc = this._rowToPrescription(row);
      presc.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return presc;
    });

    return {
      prescriptions,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByDoctor(doctorId, page = 1, limit = 10, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE pr.doctor_id = ?';
    const values = [doctorId];

    if (status) {
      whereClause += ' AND pr.status = ?';
      values.push(status);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT pr.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      ${whereClause}
      ORDER BY pr.prescribed_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM prescriptions pr ${whereClause}`, values);

    const prescriptions = rows.map(row => {
      const presc = this._rowToPrescription(row);
      presc.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      return presc;
    });

    return {
      prescriptions,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getActivePrescriptions(patientId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT pr.*,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions pr
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE pr.patient_id = ? AND pr.status = 'active'
      ORDER BY pr.prescribed_date DESC
    `, [patientId]);

    return rows.map(row => {
      const presc = this._rowToPrescription(row);
      presc.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return presc;
    });
  }

  static async getStats(startDate = null, endDate = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (startDate) {
      whereClause += ' AND prescribed_date >= ?';
      values.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND prescribed_date <= ?';
      values.push(endDate);
    }

    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count FROM prescriptions ${whereClause} GROUP BY status`,
      values
    );
    const stats = {};
    rows.forEach(r => { stats[r.status] = r.count; });
    return stats;
  }

  static async find(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM prescriptions WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToPrescription(row));
  }
}

module.exports = Prescription;
