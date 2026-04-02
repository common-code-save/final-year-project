const { getPool } = require('../config/database');

class MedicalRecord {
  static _rowToMedicalRecord(row) {
    if (!row) return null;
    const record = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      doctor_id: row.doctor_id,
      appointment_id: row.appointment_id,
      record_type: row.record_type,
      chief_complaint: row.chief_complaint,
      history_of_present_illness: row.history_of_present_illness,
      physical_examination: row.physical_examination,
      assessment: row.assessment,
      plan: row.plan,
      notes: row.notes,
      is_confidential: row.is_confidential,
      record_date: row.record_date,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    record.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return record;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM medical_records WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToMedicalRecord(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = [
      'patient_id', 'doctor_id', 'appointment_id', 'record_type',
      'chief_complaint', 'history_of_present_illness', 'physical_examination',
      'assessment', 'plan', 'notes', 'is_confidential'
    ];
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
      `INSERT INTO medical_records (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE medical_records SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const record = await this.findById(id);
    if (!record) return null;
    await pool.query('DELETE FROM medical_records WHERE id = ?', [id]);
    return record;
  }

  static async findByIdPopulated(id) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT mr.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, p.mrn as patient_mrn,
             doc.id as doctor_table_id, doc.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors doc ON mr.doctor_id = doc.id
      LEFT JOIN users du ON doc.user_id = du.id
      WHERE mr.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const record = this._rowToMedicalRecord(row);
    record.patient_id = {
      _id: row.patient_table_id,
      mrn: row.patient_mrn,
      user_id: { first_name: row.patient_first_name, last_name: row.patient_last_name }
    };
    record.doctor_id = {
      _id: row.doctor_table_id,
      user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
    };
    return record;
  }

  static async getAll(page = 1, limit = 10, patientId = null, recordType = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (patientId) {
      whereClause += ' AND mr.patient_id = ?';
      values.push(patientId);
    }
    if (recordType) {
      whereClause += ' AND mr.record_type = ?';
      values.push(recordType);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT mr.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, p.mrn as patient_mrn,
             doc.id as doctor_table_id, doc.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors doc ON mr.doctor_id = doc.id
      LEFT JOIN users du ON doc.user_id = du.id
      ${whereClause}
      ORDER BY mr.record_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM medical_records mr ${whereClause}`, values);

    const records = rows.map(row => {
      const rec = this._rowToMedicalRecord(row);
      rec.patient_id = {
        _id: row.patient_table_id,
        mrn: row.patient_mrn,
        user_id: { first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      rec.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return rec;
    });

    return {
      medicalRecords: records,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT mr.*,
             doc.id as doctor_table_id, doc.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM medical_records mr
      JOIN doctors doc ON mr.doctor_id = doc.id
      LEFT JOIN users du ON doc.user_id = du.id
      WHERE mr.patient_id = ?
      ORDER BY mr.record_date DESC
    `, [patientId]);

    return rows.map(row => {
      const rec = this._rowToMedicalRecord(row);
      rec.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return rec;
    });
  }

  static async getByDoctor(doctorId, page = 1, limit = 10) {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT mr.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, p.mrn as patient_mrn
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      WHERE mr.doctor_id = ?
      ORDER BY mr.record_date DESC
      LIMIT ? OFFSET ?
    `, [doctorId, limit, offset]);

    const [countRows] = await pool.query('SELECT COUNT(*) as total FROM medical_records WHERE doctor_id = ?', [doctorId]);

    const records = rows.map(row => {
      const rec = this._rowToMedicalRecord(row);
      rec.patient_id = {
        _id: row.patient_table_id,
        mrn: row.patient_mrn,
        user_id: { first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      return rec;
    });

    return {
      medicalRecords: records,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM medical_records WHERE 1=1';
    const values = [];
    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }
    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }
}

module.exports = MedicalRecord;
