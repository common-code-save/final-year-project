const { getPool } = require('../config/database');

class VitalSigns {
  static _rowToVitalSigns(row) {
    if (!row) return null;
    const vitals = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      recorded_by: row.recorded_by,
      blood_pressure_systolic: row.blood_pressure_systolic,
      blood_pressure_diastolic: row.blood_pressure_diastolic,
      heart_rate: row.heart_rate,
      temperature: row.temperature,
      temperature_unit: row.temperature_unit,
      oxygen_saturation: row.oxygen_saturation,
      respiratory_rate: row.respiratory_rate,
      weight: row.weight,
      height: row.height,
      notes: row.notes,
      recorded_at: row.recorded_at,
      created_at: row.created_at
    };
    vitals.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return vitals;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM vital_signs WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToVitalSigns(rows[0]);
  }

  static async findByIdPopulated(id) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT vs.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, p.mrn as patient_mrn,
             ru.first_name as recorded_by_first_name, ru.last_name as recorded_by_last_name
      FROM vital_signs vs
      JOIN patients p ON vs.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      LEFT JOIN users ru ON vs.recorded_by = ru.id
      WHERE vs.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const vitals = this._rowToVitalSigns(row);
    vitals.patient_id = {
      _id: row.patient_table_id,
      mrn: row.patient_mrn,
      user_id: { first_name: row.patient_first_name, last_name: row.patient_last_name }
    };
    if (row.recorded_by) {
      vitals.recorded_by = {
        _id: row.recorded_by,
        first_name: row.recorded_by_first_name,
        last_name: row.recorded_by_last_name
      };
    }
    return vitals;
  }

  static async create(data) {
    const pool = getPool();
    const fields = [
      'patient_id', 'recorded_by', 'blood_pressure_systolic', 'blood_pressure_diastolic',
      'heart_rate', 'temperature', 'temperature_unit', 'oxygen_saturation',
      'respiratory_rate', 'weight', 'height', 'notes'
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
      `INSERT INTO vital_signs (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE vital_signs SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const vitals = await this.findById(id);
    if (!vitals) return null;
    await pool.query('DELETE FROM vital_signs WHERE id = ?', [id]);
    return vitals;
  }

  static async getAll(page = 1, limit = 10, patientId = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (patientId) {
      whereClause += ' AND vs.patient_id = ?';
      values.push(patientId);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT vs.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, p.mrn as patient_mrn,
             ru.first_name as recorded_by_first_name, ru.last_name as recorded_by_last_name
      FROM vital_signs vs
      JOIN patients p ON vs.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      LEFT JOIN users ru ON vs.recorded_by = ru.id
      ${whereClause}
      ORDER BY vs.recorded_at DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM vital_signs vs ${whereClause}`, values);

    const vitals = rows.map(row => {
      const v = this._rowToVitalSigns(row);
      v.patient_id = {
        _id: row.patient_table_id,
        mrn: row.patient_mrn,
        user_id: { first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      if (row.recorded_by_first_name) {
        v.recorded_by = {
          _id: row.recorded_by,
          first_name: row.recorded_by_first_name,
          last_name: row.recorded_by_last_name
        };
      }
      return v;
    });

    return {
      vitalSigns: vitals,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT vs.*,
             ru.first_name as recorded_by_first_name, ru.last_name as recorded_by_last_name
      FROM vital_signs vs
      LEFT JOIN users ru ON vs.recorded_by = ru.id
      WHERE vs.patient_id = ?
      ORDER BY vs.recorded_at DESC
    `, [patientId]);

    return rows.map(row => {
      const v = this._rowToVitalSigns(row);
      if (row.recorded_by_first_name) {
        v.recorded_by = {
          _id: row.recorded_by,
          first_name: row.recorded_by_first_name,
          last_name: row.recorded_by_last_name
        };
      }
      return v;
    });
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM vital_signs WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }
}

module.exports = VitalSigns;
