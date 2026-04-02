const { getPool } = require('../config/database');

class Department {
  static _rowToDepartment(row) {
    if (!row) return null;
    const dept = {
      _id: row.id,
      id: row.id,
      name: row.name,
      type: row.type,
      description: row.description,
      location: row.location,
      head_doctor_id: row.head_doctor_id,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    dept.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return dept;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM departments WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToDepartment(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['name', 'type', 'description', 'location', 'head_doctor_id', 'is_active'];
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
      `INSERT INTO departments (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE departments SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const dept = await this.findById(id);
    if (!dept) return null;
    await pool.query('DELETE FROM departments WHERE id = ?', [id]);
    return dept;
  }

  static async getAll() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT d.*,
             du.first_name as head_doctor_first_name, du.last_name as head_doctor_last_name
      FROM departments d
      LEFT JOIN doctors doc ON d.head_doctor_id = doc.id
      LEFT JOIN users du ON doc.user_id = du.id
      ORDER BY d.name ASC
    `);

    return rows.map(row => {
      const dept = this._rowToDepartment(row);
      if (row.head_doctor_first_name) {
        dept.head_doctor_id = {
          _id: row.head_doctor_id,
          user_id: { first_name: row.head_doctor_first_name, last_name: row.head_doctor_last_name }
        };
      }
      return dept;
    });
  }

  static async getActive() {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM departments WHERE is_active = TRUE ORDER BY name ASC'
    );
    return rows.map(row => this._rowToDepartment(row));
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM departments WHERE 1=1';
    const values = [];
    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }
    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }
}

module.exports = Department;
