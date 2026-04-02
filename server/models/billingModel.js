const { getPool } = require('../config/database');

class Billing {
  static _rowToBilling(row) {
    if (!row) return null;
    const billing = {
      _id: row.id,
      id: row.id,
      patient_id: row.patient_id,
      appointment_id: row.appointment_id,
      bill_number: row.bill_number,
      service_description: row.service_description,
      amount: parseFloat(row.amount),
      discount: parseFloat(row.discount),
      total_amount: parseFloat(row.total_amount),
      payment_status: row.payment_status,
      payment_method: row.payment_method,
      paid_amount: parseFloat(row.paid_amount),
      receipt_number: row.receipt_number,
      notes: row.notes,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    billing.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return billing;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM billing WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToBilling(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const billNumber = data.bill_number || `BILL-${Date.now()}`;
    const totalAmount = (data.amount || 0) - (data.discount || 0);
    
    const fields = ['patient_id', 'appointment_id', 'bill_number', 'service_description', 'amount', 'discount', 'total_amount', 'payment_status', 'payment_method', 'paid_amount', 'receipt_number', 'notes', 'created_by'];
    const insertFields = [];
    const insertValues = [];

    for (const field of fields) {
      if (data[field] !== undefined) {
        insertFields.push(field);
        insertValues.push(data[field]);
      }
    }

    if (!insertFields.includes('bill_number')) {
      insertFields.push('bill_number');
      insertValues.push(billNumber);
    }
    if (!insertFields.includes('total_amount')) {
      insertFields.push('total_amount');
      insertValues.push(totalAmount);
    }

    const placeholders = insertFields.map(() => '?').join(', ');
    const [result] = await pool.query(
      `INSERT INTO billing (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE billing SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const billing = await this.findById(id);
    if (!billing) return null;
    const pool = getPool();
    await pool.query('DELETE FROM billing WHERE id = ?', [id]);
    return billing;
  }

  static async getAll(page = 1, limit = 10, status = null, date = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (status) {
      whereClause += ' AND b.payment_status = ?';
      values.push(status);
    }
    if (date) {
      whereClause += ' AND DATE(b.created_at) = ?';
      values.push(date);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT b.*,
             p.id as patient_table_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone
      FROM billing b
      JOIN patients p ON b.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM billing b ${whereClause}`, values);

    const records = rows.map(row => {
      const bill = this._rowToBilling(row);
      bill.patient_id = {
        _id: row.patient_table_id,
        first_name: row.patient_first_name,
        last_name: row.patient_last_name,
        phone: row.patient_phone
      };
      return bill;
    });

    return {
      billing: records,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId) {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT * FROM billing WHERE patient_id = ? ORDER BY created_at DESC
    `, [patientId]);
    return rows.map(row => this._rowToBilling(row));
  }

  static async getTodayStats() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) as total_bills,
        SUM(total_amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) as paid_count,
        SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) as pending_count
      FROM billing WHERE DATE(created_at) = CURDATE()
    `);
    return {
      total_bills: rows[0].total_bills || 0,
      total_amount: parseFloat(rows[0].total_amount) || 0,
      total_paid: parseFloat(rows[0].total_paid) || 0,
      paid_count: rows[0].paid_count || 0,
      pending_count: rows[0].pending_count || 0
    };
  }

  static async getStats(startDate = null, endDate = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (startDate) {
      whereClause += ' AND created_at >= ?';
      values.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND created_at <= ?';
      values.push(endDate);
    }

    const [rows] = await pool.query(`
      SELECT 
        payment_status, COUNT(*) as count, SUM(total_amount) as total
      FROM billing ${whereClause}
      GROUP BY payment_status
    `, values);

    const stats = {};
    rows.forEach(r => {
      stats[r.payment_status] = { count: r.count, total: parseFloat(r.total) || 0 };
    });
    return stats;
  }
}

module.exports = Billing;
