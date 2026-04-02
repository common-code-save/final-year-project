const bcrypt = require('bcrypt');
const { getPool } = require('../config/database');

class User {
  static _rowToUser(row, includePassword = false) {
    if (!row) return null;
    const user = {
      _id: row.id,
      id: row.id,
      email: row.email,
      username: row.username,
      first_name: row.first_name,
      last_name: row.last_name,
      role: row.role,
      phone: row.phone,
      address: row.address,
      date_of_birth: row.date_of_birth,
      gender: row.gender,
      profile_picture: row.profile_picture,
      is_active: !!row.is_active,
      approval_status: row.approval_status,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    if (includePassword) {
      user.password = row.password;
    }
    user.toJSON = function () {
      const obj = { ...this };
      delete obj.password;
      delete obj.toJSON;
      delete obj.save;
      delete obj._includePassword;
      return obj;
    };
    user.save = async function () {
      const pool = getPool();
      if (this._includePassword && this.password) {
        this.password = await bcrypt.hash(this.password, 10);
      }
      const fields = ['email', 'username', 'password', 'first_name', 'last_name', 'role', 'phone', 'address', 'date_of_birth', 'gender', 'profile_picture', 'is_active', 'approval_status'];
      const updates = [];
      const values = [];
      for (const field of fields) {
        if (this[field] !== undefined) {
          updates.push(`${field} = ?`);
          values.push(this[field]);
        }
      }
      values.push(this.id);
      await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
      return this;
    };
    return user;
  }

  static async findOne(query) {
    const pool = getPool();
    let sql = 'SELECT * FROM users WHERE ';
    const values = [];

    if (query.$or) {
      const conditions = query.$or.map(cond => {
        if (cond.email) {
          values.push(cond.email.toLowerCase().trim());
          return 'email = ?';
        }
        if (cond.username) {
          values.push(cond.username.trim());
          return 'username = ?';
        }
        return null;
      }).filter(Boolean);
      sql += `(${conditions.join(' OR ')})`;
    } else {
      const conditions = [];
      for (const [key, value] of Object.entries(query)) {
        if (key === '_includePassword') continue;
        conditions.push(`${key} = ?`);
        values.push(value);
      }
      sql += conditions.join(' AND ');
    }

    const [rows] = await pool.query(sql, values);
    if (rows.length === 0) return null;
    return this._rowToUser(rows[0], query._includePassword);
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToUser(rows[0]);
  }

  static async findByEmail(email) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (rows.length === 0) return null;
    return this._rowToUser(rows[0], true);
  }

  static async findByUsername(username) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username.trim()]);
    if (rows.length === 0) return null;
    return this._rowToUser(rows[0], true);
  }

  static async findByEmailOrUsername(identifier) {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [identifier.toLowerCase().trim(), identifier.trim()]
    );
    if (rows.length === 0) return null;
    return this._rowToUser(rows[0], true);
  }

  static async create(data) {
    const pool = getPool();
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const fields = ['email', 'username', 'password', 'first_name', 'last_name', 'role', 'phone', 'address', 'date_of_birth', 'gender', 'profile_picture', 'is_active', 'approval_status'];
    const insertFields = ['password'];
    const insertValues = [hashedPassword];

    for (const field of fields) {
      if (field === 'password') continue;
      if (data[field] !== undefined) {
        insertFields.push(field);
        insertValues.push(data[field]);
      }
    }

    const placeholders = insertFields.map(() => '?').join(', ');
    const [result] = await pool.query(
      `INSERT INTO users (${insertFields.join(', ')}) VALUES (${placeholders})`,
      insertValues
    );

    const user = await this.findById(result.insertId);
    user.password = hashedPassword;
    user.toJSON = function () {
      const obj = { ...this };
      delete obj.password;
      delete obj.toJSON;
      delete obj.save;
      return obj;
    };
    user.save = async function () {
      const pool = getPool();
      const hashedPw = await bcrypt.hash(this.password, 10);
      await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPw, this.id]);
      this.password = hashedPw;
      return this;
    };
    return user;
  }

  static async find(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM users WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToUser(row));
  }

  static async findWithOptions(filter = {}, options = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM users WHERE 1=1';
    let countSql = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const values = [];
    const countValues = [];

    if (filter.role) {
      sql += ' AND role = ?';
      countSql += ' AND role = ?';
      values.push(filter.role);
      countValues.push(filter.role);
    }
    if (filter.approval_status) {
      sql += ' AND approval_status = ?';
      values.push(filter.approval_status);
      countValues.push(filter.approval_status);
    }

    if (options.sort) {
      const sortField = Object.keys(options.sort)[0];
      const sortOrder = options.sort[sortField] === -1 ? 'DESC' : 'ASC';
      sql += ` ORDER BY ${sortField} ${sortOrder}`;
    }

    if (options.skip !== undefined && options.limit !== undefined) {
      sql += ' LIMIT ? OFFSET ?';
      values.push(options.limit, options.skip);
    }

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToUser(row));
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    const [rows] = await pool.query(sql, values);
    return rows[0].total;
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const pool = getPool();
    const fields = Object.keys(updateData);
    if (fields.length === 0) return this.findById(id);

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = [...Object.values(updateData), id];

    await pool.query(`UPDATE users SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const user = await this.findById(id);
    if (!user) return null;
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return user;
  }

  static async getAll(page = 1, limit = 10, role = null) {
    const pool = getPool();
    let whereClause = '';
    const values = [];

    if (role) {
      whereClause = 'WHERE role = ?';
      values.push(role);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(
      `SELECT * FROM users ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, values);

    return {
      users: rows.map(row => this._rowToUser(row)),
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async updateApprovalStatus(id, status) {
    const pool = getPool();
    await pool.query('UPDATE users SET approval_status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  }

  static async getByApprovalStatus(status) {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE approval_status = ? ORDER BY created_at DESC',
      [status]
    );
    return rows.map(row => this._rowToUser(row));
  }

  static async getStats() {
    const pool = getPool();

    const [roleRows] = await pool.query(
      "SELECT role, COUNT(*) as count FROM users WHERE is_active = 1 GROUP BY role"
    );
    const byRole = {};
    roleRows.forEach(r => { byRole[r.role] = r.count; });

    const [approvalRows] = await pool.query(
      "SELECT approval_status, COUNT(*) as count FROM users GROUP BY approval_status"
    );
    const byApprovalStatus = { pending: 0, approved: 0, rejected: 0 };
    approvalRows.forEach(r => { byApprovalStatus[r.approval_status] = r.count; });

    const [totalRows] = await pool.query("SELECT COUNT(*) as total FROM users");
    const totalUsers = totalRows[0].total;

    return {
      byRole,
      byApprovalStatus,
      totalUsers
    };
  }
}

module.exports = User;
