const { getPool } = require('../config/database');

class AuditLog {
  static _rowToAuditLog(row) {
    if (!row) return null;
    return {
      _id: row.id,
      id: row.id,
      user_id: row.user_id,
      action: row.action,
      table_name: row.table_name,
      record_id: row.record_id,
      old_values: row.old_values,
      new_values: row.new_values,
      ip_address: row.ip_address,
      user_agent: row.user_agent,
      created_at: row.created_at
    };
  }

  static async logActivity(userId, action, tableName, recordId, oldValues = null, newValues = null, req = null) {
    try {
      const pool = getPool();
      await pool.query(
        `INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          action,
          tableName,
          recordId,
          oldValues ? JSON.stringify(oldValues) : null,
          newValues ? JSON.stringify(newValues) : null,
          req ? req.ip : null,
          req ? req.get('User-Agent') : null
        ]
      );
    } catch (error) {
      console.error('Failed to log activity:', error.message);
    }
  }

  static async find(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT * FROM audit_logs WHERE 1=1';
    const values = [];

    for (const [key, value] of Object.entries(filter)) {
      sql += ` AND ${key} = ?`;
      values.push(value);
    }

    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToAuditLog(row));
  }
}

module.exports = AuditLog;
