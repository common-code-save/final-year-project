const { getPool } = require('../config/database');

class Medication {
  static _rowToMedication(row) {
    if (!row) return null;
    const med = {
      _id: row.id,
      id: row.id,
      name: row.name,
      generic_name: row.generic_name,
      strength: row.strength,
      form: row.form,
      category: row.category,
      description: row.description,
      stock_quantity: row.stock_quantity,
      min_stock_level: row.min_stock_level,
      unit_price: row.unit_price,
      supplier: row.supplier,
      batch_number: row.batch_number,
      expiry_date: row.expiry_date,
      side_effects: row.side_effects,
      contraindications: row.contraindications,
      is_active: row.is_active,
      added_by: row.added_by,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    med.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return med;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM medications WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToMedication(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = [
      'name', 'generic_name', 'strength', 'form', 'category', 'description',
      'stock_quantity', 'min_stock_level', 'unit_price', 'supplier',
      'batch_number', 'expiry_date', 'side_effects', 'contraindications',
      'is_active', 'added_by'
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
      `INSERT INTO medications (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE medications SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const med = await this.findById(id);
    if (!med) return null;
    await pool.query('DELETE FROM medications WHERE id = ?', [id]);
    return med;
  }

  static async getAll(page = 1, limit = 10, search = '', category = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR generic_name LIKE ?)';
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern);
    }
    if (category) {
      whereClause += ' AND category = ?';
      values.push(category);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(
      `SELECT * FROM medications ${whereClause} ORDER BY name ASC LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM medications ${whereClause}`, values);

    return {
      medications: rows.map(row => this._rowToMedication(row)),
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getActive() {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM medications WHERE is_active = TRUE ORDER BY name ASC'
    );
    return rows.map(row => this._rowToMedication(row));
  }

  static async getLowStock() {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM medications WHERE stock_quantity <= min_stock_level AND is_active = TRUE ORDER BY stock_quantity ASC'
    );
    return rows.map(row => this._rowToMedication(row));
  }

  static async getExpired() {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM medications WHERE expiry_date IS NOT NULL AND expiry_date < CURDATE() AND is_active = TRUE ORDER BY expiry_date ASC'
    );
    return rows.map(row => this._rowToMedication(row));
  }

  static async getExpiringSoon(days = 30) {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM medications WHERE expiry_date IS NOT NULL AND expiry_date >= CURDATE() AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY) AND is_active = TRUE ORDER BY expiry_date ASC',
      [days]
    );
    return rows.map(row => this._rowToMedication(row));
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM medications WHERE 1=1';
    const values = [];
    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }
    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }
}

module.exports = Medication;
