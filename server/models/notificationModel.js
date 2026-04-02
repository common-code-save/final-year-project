const { getPool } = require('../config/database');

class Notification {
  static _rowToNotification(row) {
    if (!row) return null;
    return {
      _id: row.id,
      id: row.id,
      user_id: row.user_id,
      title: row.title,
      message: row.message,
      type: row.type,
      reference_type: row.reference_type,
      reference_id: row.reference_id,
      is_read: !!row.is_read,
      read_at: row.read_at,
      created_at: row.created_at
    };
  }

  static async create(data) {
    const pool = getPool();
    const [result] = await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.user_id, data.title, data.message, data.type || 'system', data.reference_type || null, data.reference_id || null]
    );
    return this.findById(result.insertId);
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM notifications WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToNotification(rows[0]);
  }

  static async findByUser(userId, options = {}) {
    const pool = getPool();
    const { limit = 50, offset = 0, unreadOnly = false } = options;

    let sql = 'SELECT * FROM notifications WHERE user_id = ?';
    const values = [userId];

    if (unreadOnly) {
      sql += ' AND is_read = FALSE';
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    values.push(limit, offset);

    const [rows] = await pool.query(sql, values);
    return rows.map(row => this._rowToNotification(row));
  }

  static async getUnreadCount(userId) {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    return rows[0].count;
  }

  static async markAsRead(id, userId) {
    const pool = getPool();
    await pool.query(
      'UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return this.findById(id);
  }

  static async markAllAsRead(userId) {
    const pool = getPool();
    await pool.query(
      'UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    return { success: true };
  }

  static async deleteById(id, userId) {
    const pool = getPool();
    await pool.query('DELETE FROM notifications WHERE id = ? AND user_id = ?', [id, userId]);
    return { success: true };
  }

  static async deleteAllRead(userId) {
    const pool = getPool();
    await pool.query('DELETE FROM notifications WHERE user_id = ? AND is_read = TRUE', [userId]);
    return { success: true };
  }

  static async createForRole(role, data) {
    const pool = getPool();
    const [users] = await pool.query('SELECT id FROM users WHERE role = ? AND is_active = 1', [role]);
    const notifications = [];
    for (const user of users) {
      const notification = await this.create({
        user_id: user.id,
        title: data.title,
        message: data.message,
        type: data.type || 'system',
        reference_type: data.reference_type || null,
        reference_id: data.reference_id || null
      });
      notifications.push(notification);
    }
    return notifications;
  }

  static async createForRoles(roles, data) {
    const notifications = [];
    for (const role of roles) {
      const roleNotifications = await this.createForRole(role, data);
      notifications.push(...roleNotifications);
    }
    return notifications;
  }

  static async createForUser(userId, data) {
    return this.create({
      user_id: userId,
      title: data.title,
      message: data.message,
      type: data.type || 'system',
      reference_type: data.reference_type || null,
      reference_id: data.reference_id || null
    });
  }

  static async getStats(userId) {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_read = FALSE THEN 1 ELSE 0 END) as unread,
        SUM(CASE WHEN is_read = TRUE THEN 1 ELSE 0 END) as read_count
       FROM notifications WHERE user_id = ?`,
      [userId]
    );
    return {
      total: rows[0].total,
      unread: rows[0].unread,
      read: rows[0].read_count
    };
  }
}

module.exports = Notification;
