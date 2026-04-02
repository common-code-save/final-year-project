const { getPool } = require('../config/database');

class PatientQueue {
  static _rowToQueue(row) {
    if (!row) return null;
    const queue = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      doctor_id: row.doctor_id,
      appointment_id: row.appointment_id,
      queue_number: row.queue_number,
      priority: row.priority,
      status: row.status,
      check_in_time: row.check_in_time,
      called_time: row.called_time,
      completed_time: row.completed_time,
      notes: row.notes,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    queue.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return queue;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM patient_queue WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToQueue(rows[0]);
  }

  static async create(data) {
    const pool = getPool();

    const [countRows] = await pool.query(
      "SELECT COUNT(*) as count FROM patient_queue WHERE DATE(check_in_time) = CURDATE()"
    );
    const queueNumber = countRows[0].count + 1;

    const fields = ['patient_id', 'doctor_id', 'appointment_id', 'queue_number', 'priority', 'status', 'notes', 'created_by'];
    const insertFields = [];
    const insertValues = [];

    for (const field of fields) {
      if (data[field] !== undefined) {
        insertFields.push(field);
        insertValues.push(data[field]);
      }
    }

    if (!insertFields.includes('queue_number')) {
      insertFields.push('queue_number');
      insertValues.push(queueNumber);
    }

    const placeholders = insertFields.map(() => '?').join(', ');
    const [result] = await pool.query(
      `INSERT INTO patient_queue (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE patient_queue SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const queue = await this.findById(id);
    if (!queue) return null;
    const pool = getPool();
    await pool.query('DELETE FROM patient_queue WHERE id = ?', [id]);
    return queue;
  }

  static async getTodayQueue(status = null, priority = null) {
    const pool = getPool();
    let whereClause = 'WHERE DATE(q.check_in_time) = CURDATE()';
    const values = [];

    if (status) {
      whereClause += ' AND q.status = ?';
      values.push(status);
    }
    if (priority) {
      whereClause += ' AND q.priority = ?';
      values.push(priority);
    }

    const [rows] = await pool.query(`
      SELECT q.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone,
             d.id as doctor_table_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM patient_queue q
      JOIN patients p ON q.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      LEFT JOIN doctors d ON q.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      ${whereClause}
      ORDER BY 
        FIELD(q.priority, 'emergency', 'urgent', 'normal'),
        q.queue_number ASC
    `, values);

    return rows.map(row => {
      const queue = this._rowToQueue(row);
      queue.patient_id = {
        _id: row.patient_table_id,
        first_name: row.patient_first_name,
        last_name: row.patient_last_name,
        phone: row.patient_phone
      };
      if (row.doctor_table_id) {
        queue.doctor_id = {
          _id: row.doctor_table_id,
          first_name: row.doctor_first_name,
          last_name: row.doctor_last_name
        };
      }
      return queue;
    });
  }

  static async getTodayStats() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) as waiting,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN priority = 'emergency' THEN 1 ELSE 0 END) as emergency,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent
      FROM patient_queue WHERE DATE(check_in_time) = CURDATE()
    `);

    return {
      total: rows[0].total || 0,
      waiting: rows[0].waiting || 0,
      in_progress: rows[0].in_progress || 0,
      completed: rows[0].completed || 0,
      emergency: rows[0].emergency || 0,
      urgent: rows[0].urgent || 0
    };
  }

  static async getNextQueueNumber() {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT MAX(queue_number) as max_num FROM patient_queue WHERE DATE(check_in_time) = CURDATE()"
    );
    return (rows[0].max_num || 0) + 1;
  }
}

module.exports = PatientQueue;
