const { getPool } = require('../config/database');

class Inventory {
  static _rowToItem(row) {
    if (!row) return null;
    const item = {
      _id: row.id,
      id: row.id,
      item_name: row.item_name,
      item_code: row.item_code,
      category: row.category,
      description: row.description,
      quantity: row.quantity,
      unit: row.unit,
      unit_price: row.unit_price,
      supplier: row.supplier,
      batch_number: row.batch_number,
      expiry_date: row.expiry_date,
      reorder_level: row.reorder_level,
      status: row.status,
      location: row.location,
      added_by: row.added_by,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    item.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return item;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM inventory WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToItem(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['item_name', 'item_code', 'category', 'description', 'quantity', 'unit', 'unit_price', 'supplier', 'batch_number', 'expiry_date', 'reorder_level', 'status', 'location', 'added_by'];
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
      `INSERT INTO inventory (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE inventory SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const item = await this.findById(id);
    if (!item) return null;
    await pool.query('DELETE FROM inventory WHERE id = ?', [id]);
    return item;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM inventory WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }

  static async getAll(page = 1, limit = 10, category = null, status = null, search = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (category) {
      whereClause += ' AND i.category = ?';
      values.push(category);
    }
    if (status) {
      whereClause += ' AND i.status = ?';
      values.push(status);
    }
    if (search) {
      whereClause += ' AND (i.item_name LIKE ? OR i.item_code LIKE ? OR i.supplier LIKE ?)';
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern, searchPattern);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT i.*,
             u.first_name as added_by_first_name, u.last_name as added_by_last_name
      FROM inventory i
      LEFT JOIN users u ON i.added_by = u.id
      ${whereClause}
      ORDER BY i.created_at DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM inventory i ${whereClause}`, values);

    const items = rows.map(row => {
      const item = this._rowToItem(row);
      if (row.added_by_first_name) {
        item.added_by = {
          _id: row.added_by,
          first_name: row.added_by_first_name,
          last_name: row.added_by_last_name
        };
      }
      return item;
    });

    return {
      items,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getStats() {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT 
        COUNT(*) as total_items,
        SUM(quantity) as total_quantity,
        SUM(quantity * unit_price) as total_value,
        SUM(CASE WHEN status = 'in_stock' THEN 1 ELSE 0 END) as in_stock,
        SUM(CASE WHEN status = 'low_stock' THEN 1 ELSE 0 END) as low_stock,
        SUM(CASE WHEN status = 'out_of_stock' THEN 1 ELSE 0 END) as out_of_stock,
        SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired
      FROM inventory`
    );
    return rows[0];
  }

  static async getLowStockItems() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT * FROM inventory
      WHERE quantity <= reorder_level AND status != 'expired'
      ORDER BY quantity ASC
    `);
    return rows.map(row => this._rowToItem(row));
  }

  static async updateStatus(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM inventory WHERE id = ?', [id]);
    if (rows.length === 0) return null;

    const item = rows[0];
    let status = 'in_stock';

    if (item.quantity <= 0) {
      status = 'out_of_stock';
    } else if (item.expiry_date && new Date(item.expiry_date) < new Date()) {
      status = 'expired';
    } else if (item.quantity <= item.reorder_level) {
      status = 'low_stock';
    }

    await pool.query('UPDATE inventory SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  }

  static async getExpiredItems() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT i.*,
             u.first_name as added_by_first_name, u.last_name as added_by_last_name
      FROM inventory i
      LEFT JOIN users u ON i.added_by = u.id
      WHERE i.expiry_date IS NOT NULL AND i.expiry_date < CURDATE()
      ORDER BY i.expiry_date ASC
    `);
    return rows.map(row => {
      const item = this._rowToItem(row);
      if (row.added_by_first_name) {
        item.added_by = {
          _id: row.added_by,
          first_name: row.added_by_first_name,
          last_name: row.added_by_last_name
        };
      }
      return item;
    });
  }

  static async getExpiringSoon(days = 30) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT i.*,
             u.first_name as added_by_first_name, u.last_name as added_by_last_name
      FROM inventory i
      LEFT JOIN users u ON i.added_by = u.id
      WHERE i.expiry_date IS NOT NULL
        AND i.expiry_date >= CURDATE()
        AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
      ORDER BY i.expiry_date ASC
    `, [days]);
    return rows.map(row => this._rowToItem(row));
  }
}

module.exports = Inventory;
