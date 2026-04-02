const { getPool } = require('../config/database');

class LabTest {
  static _rowToLabTest(row) {
    if (!row) return null;
    const labTest = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      doctor_id: row.doctor_id,
      appointment_id: row.appointment_id,
      test_name: row.test_name,
      test_type: row.test_type,
      description: row.description,
      status: row.status,
      ordered_date: row.ordered_date,
      completed_date: row.completed_date,
      results: row.results,
      normal_range: row.normal_range,
      technician_id: row.technician_id,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    labTest.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return labTest;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM lab_tests WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToLabTest(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['patient_id', 'doctor_id', 'appointment_id', 'test_name', 'test_type', 'description', 'status', 'ordered_date', 'completed_date', 'results', 'normal_range', 'technician_id'];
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
      `INSERT INTO lab_tests (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE lab_tests SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const labTest = await this.findById(id);
    if (!labTest) return null;
    await pool.query('DELETE FROM lab_tests WHERE id = ?', [id]);
    return labTest;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM lab_tests WHERE 1=1';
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
      SELECT lt.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             tu.first_name as tech_first_name, tu.last_name as tech_last_name
      FROM lab_tests lt
      JOIN patients p ON lt.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON lt.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users tu ON lt.technician_id = tu.id
      WHERE lt.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const labTest = this._rowToLabTest(row);
    labTest.patient_id = {
      _id: row.patient_table_id,
      user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
    };
    labTest.doctor_id = {
      _id: row.doctor_table_id,
      user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
    };
    if (row.tech_first_name) {
      labTest.technician_id = { _id: row.technician_id, first_name: row.tech_first_name, last_name: row.tech_last_name };
    }
    return labTest;
  }

  static async getAll(page = 1, limit = 10, status = null, patientId = null, doctorId = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (status) {
      whereClause += ' AND lt.status = ?';
      values.push(status);
    }
    if (patientId) {
      whereClause += ' AND lt.patient_id = ?';
      values.push(patientId);
    }
    if (doctorId) {
      whereClause += ' AND lt.doctor_id = ?';
      values.push(doctorId);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT lt.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             tu.first_name as tech_first_name, tu.last_name as tech_last_name
      FROM lab_tests lt
      JOIN patients p ON lt.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON lt.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users tu ON lt.technician_id = tu.id
      ${whereClause}
      ORDER BY lt.ordered_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM lab_tests lt ${whereClause}`, values);

    const labTests = rows.map(row => {
      const lt = this._rowToLabTest(row);
      lt.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      lt.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      if (row.tech_first_name) {
        lt.technician_id = { _id: row.technician_id, first_name: row.tech_first_name, last_name: row.tech_last_name };
      }
      return lt;
    });

    return {
      labTests,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId, page = 1, limit = 10, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE lt.patient_id = ?';
    const values = [patientId];

    if (status) {
      whereClause += ' AND lt.status = ?';
      values.push(status);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT lt.*,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             tu.first_name as tech_first_name, tu.last_name as tech_last_name
      FROM lab_tests lt
      JOIN doctors d ON lt.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users tu ON lt.technician_id = tu.id
      ${whereClause}
      ORDER BY lt.ordered_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM lab_tests lt ${whereClause}`, values);

    const labTests = rows.map(row => {
      const lt = this._rowToLabTest(row);
      lt.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      if (row.tech_first_name) {
        lt.technician_id = { _id: row.technician_id, first_name: row.tech_first_name, last_name: row.tech_last_name };
      }
      return lt;
    });

    return {
      labTests,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getPendingTests() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT lt.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM lab_tests lt
      JOIN patients p ON lt.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON lt.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE lt.status IN ('ordered', 'sample_collected', 'processing')
      ORDER BY lt.ordered_date ASC
    `);

    return rows.map(row => {
      const lt = this._rowToLabTest(row);
      lt.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name, phone: row.patient_phone }
      };
      lt.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return lt;
    });
  }

  static async getStats(startDate = null, endDate = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (startDate) {
      whereClause += ' AND ordered_date >= ?';
      values.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND ordered_date <= ?';
      values.push(endDate);
    }

    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count FROM lab_tests ${whereClause} GROUP BY status`,
      values
    );
    const stats = {};
    rows.forEach(r => { stats[r.status] = r.count; });
    return stats;
  }

  static async getTestTypes() {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT DISTINCT test_type FROM lab_tests WHERE test_type IS NOT NULL AND test_type != '' ORDER BY test_type"
    );
    return rows.map(r => r.test_type);
  }
}

module.exports = LabTest;
