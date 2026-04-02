const { getPool } = require('../config/database');

class Patient {
  static _rowToPatient(row) {
    if (!row) return null;
    const patient = {
      _id: row.id,
      id: row.id,
      user_id: row.user_id,
      mrn: row.mrn,
      first_name: row.first_name,
      last_name: row.last_name,
      age: row.age,
      gender: row.gender,
      campus: row.campus,
      department: row.department,
      dorm_no: row.dorm_no,
      block_no: row.block_no,
      phone: row.phone,
      email: row.email,
      student_id: row.student_id,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    patient.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      delete obj.save;
      return obj;
    };
    patient.save = async function () {
      const pool = getPool();
      const fields = ['user_id', 'mrn', 'first_name', 'last_name', 'age', 'gender', 'campus', 'department', 'dorm_no', 'block_no', 'phone', 'email', 'student_id'];
      const updates = [];
      const values = [];
      for (const field of fields) {
        if (this[field] !== undefined) {
          updates.push(`${field} = ?`);
          values.push(this[field]);
        }
      }
      values.push(this.id);
      await pool.query(`UPDATE patients SET ${updates.join(', ')} WHERE id = ?`, values);
      return this;
    };
    return patient;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM patients WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToPatient(rows[0]);
  }

  static async findOne(query) {
    const pool = getPool();
    const conditions = [];
    const values = [];
    for (const [key, value] of Object.entries(query)) {
      conditions.push(`${key} = ?`);
      values.push(value);
    }
    const sql = `SELECT * FROM patients WHERE ${conditions.join(' AND ')} LIMIT 1`;
    const [rows] = await pool.query(sql, values);
    if (rows.length === 0) return null;
    return this._rowToPatient(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['user_id', 'mrn', 'first_name', 'last_name', 'age', 'gender', 'campus', 'department', 'dorm_no', 'block_no', 'phone', 'email', 'student_id'];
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
      `INSERT INTO patients (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE patients SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const patient = await this.findById(id);
    if (!patient) return null;
    await pool.query('DELETE FROM patients WHERE id = ?', [id]);
    return patient;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM patients WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      if (key === '$or') continue;
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }

  static async getAll(page = 1, limit = 10, search = '') {
    const pool = getPool();
    let whereClause = '';
    const values = [];

    if (search) {
      whereClause = 'WHERE first_name LIKE ? OR last_name LIKE ? OR mrn LIKE ? OR student_id LIKE ? OR phone LIKE ?';
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(
      `SELECT * FROM patients ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM patients ${whereClause}`, values);

    return {
      patients: rows.map(row => this._rowToPatient(row)),
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async find(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM patients WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToPatient(row));
  }
}

module.exports = Patient;
