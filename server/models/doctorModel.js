const { getPool } = require('../config/database');

class Doctor {
  static _rowToDoctor(row) {
    if (!row) return null;
    const doctor = {
      _id: row.id,
      id: row.id,
      user_id: row.user_id,
      license_number: row.license_number,
      specialization: row.specialization,
      department: row.department,
      years_experience: row.years_experience,
      education: row.education,
      consultation_fee: row.consultation_fee,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    doctor.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return doctor;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM doctors WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToDoctor(rows[0]);
  }

  static async findByIdWithUser(doctorId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT d.*, u.email, u.first_name, u.last_name, u.phone, u.address, u.is_active
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = ? AND u.is_active = 1
    `, [doctorId]);

    if (rows.length === 0) return null;
    const doctor = this._rowToDoctor(rows[0]);
    doctor.user_id = {
      _id: rows[0].user_id,
      email: rows[0].email,
      first_name: rows[0].first_name,
      last_name: rows[0].last_name,
      phone: rows[0].phone,
      address: rows[0].address
    };
    return doctor;
  }

  static async findByUserId(userId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT d.*, u.email, u.first_name, u.last_name, u.phone, u.address, u.is_active
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.user_id = ? AND u.is_active = 1
    `, [userId]);

    if (rows.length === 0) return null;
    const doctor = this._rowToDoctor(rows[0]);
    doctor.user_id = {
      _id: rows[0].user_id,
      email: rows[0].email,
      first_name: rows[0].first_name,
      last_name: rows[0].last_name,
      phone: rows[0].phone,
      address: rows[0].address
    };
    return doctor;
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['user_id', 'license_number', 'specialization', 'department', 'years_experience', 'education', 'consultation_fee'];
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
      `INSERT INTO doctors (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE doctors SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async getAll(page = 1, limit = 10, specialization = null) {
    const pool = getPool();
    let whereClause = 'WHERE u.is_active = 1';
    const values = [];

    if (specialization) {
      whereClause += ' AND d.specialization = ?';
      values.push(specialization);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT d.*, u.email, u.first_name, u.last_name, u.phone
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      ${whereClause}
      ORDER BY u.first_name ASC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`
      SELECT COUNT(*) as total FROM doctors d
      JOIN users u ON d.user_id = u.id
      ${whereClause}
    `, values);

    const doctors = rows.map(row => {
      const doctor = this._rowToDoctor(row);
      doctor.user_id = {
        _id: row.user_id,
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name,
        phone: row.phone
      };
      return doctor;
    });

    return {
      doctors,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getPatients(doctorId, page = 1, limit = 10) {
    const pool = getPool();
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(`
      SELECT DISTINCT p.*, u.first_name, u.last_name, u.email, u.phone
      FROM patients p
      JOIN appointments a ON p.id = a.patient_id
      LEFT JOIN users u ON p.user_id = u.id
      WHERE a.doctor_id = ?
      ORDER BY u.last_name ASC, u.first_name ASC
      LIMIT ? OFFSET ?
    `, [doctorId, limit, offset]);

    const [countRows] = await pool.query(`
      SELECT COUNT(DISTINCT p.id) as total
      FROM patients p
      JOIN appointments a ON p.id = a.patient_id
      WHERE a.doctor_id = ?
    `, [doctorId]);

    const patients = rows.map(row => {
      const Patient = require('./patientModel');
      const patient = Patient._rowToPatient(row);
      if (row.first_name) {
        patient.user_id = {
          _id: row.user_id,
          first_name: row.first_name,
          last_name: row.last_name,
          email: row.email,
          phone: row.phone
        };
      }
      return patient;
    });

    return {
      patients,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getAppointments(doctorId, date = null, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE a.doctor_id = ?';
    const values = [doctorId];

    if (date) {
      whereClause += ' AND DATE(a.appointment_date) = ?';
      values.push(date);
    }
    if (status) {
      whereClause += ' AND a.status = ?';
      values.push(status);
    }

    const [rows] = await pool.query(`
      SELECT a.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      ${whereClause}
      ORDER BY a.appointment_date ASC
    `, values);

    const Appointment = require('./appointmentModel');
    return rows.map(row => {
      const appt = Appointment._rowToAppointment(row);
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

  static async getSpecializations() {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT DISTINCT specialization FROM doctors WHERE specialization IS NOT NULL AND specialization != '' ORDER BY specialization"
    );
    return rows.map(r => r.specialization);
  }
}

module.exports = Doctor;
