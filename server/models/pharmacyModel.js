const { getPool } = require('../config/database');

class PharmacyDispensing {
  static _rowToDispensing(row) {
    if (!row) return null;
    const dispensing = {
      _id: row.id,
      id: row.id,
      prescription_id: row.prescription_id,
      patient_id: row.patient_id,
      pharmacist_id: row.pharmacist_id,
      medication_name: row.medication_name,
      quantity_dispensed: row.quantity_dispensed,
      batch_number: row.batch_number,
      expiry_date: row.expiry_date,
      dispensing_date: row.dispensing_date,
      status: row.status,
      notes: row.notes,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
    dispensing.toObject = function () {
      const obj = { ...this };
      delete obj.toObject;
      return obj;
    };
    return dispensing;
  }

  static async findById(id) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM pharmacy_dispensing WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return this._rowToDispensing(rows[0]);
  }

  static async create(data) {
    const pool = getPool();
    const fields = ['prescription_id', 'patient_id', 'pharmacist_id', 'medication_name', 'quantity_dispensed', 'batch_number', 'expiry_date', 'dispensing_date', 'status', 'notes'];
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
      `INSERT INTO pharmacy_dispensing (${insertFields.join(', ')}) VALUES (${placeholders})`,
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

    await pool.query(`UPDATE pharmacy_dispensing SET ${setClause} WHERE id = ?`, values);

    if (options.new) {
      return this.findById(id);
    }
    return null;
  }

  static async findByIdAndDelete(id) {
    const pool = getPool();
    const dispensing = await this.findById(id);
    if (!dispensing) return null;
    await pool.query('DELETE FROM pharmacy_dispensing WHERE id = ?', [id]);
    return dispensing;
  }

  static async countDocuments(filter = {}) {
    const pool = getPool();
    let sql = 'SELECT COUNT(*) as total FROM pharmacy_dispensing WHERE 1=1';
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
      SELECT pd.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             pr.id as presc_table_id, pr.doctor_id as presc_doctor_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             phu.first_name as pharma_first_name, phu.last_name as pharma_last_name
      FROM pharmacy_dispensing pd
      JOIN patients p ON pd.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN prescriptions pr ON pd.prescription_id = pr.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users phu ON pd.pharmacist_id = phu.id
      WHERE pd.id = ?
    `, [id]);

    if (rows.length === 0) return null;

    const row = rows[0];
    const dispensing = this._rowToDispensing(row);
    dispensing.patient_id = {
      _id: row.patient_table_id,
      user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
    };
    dispensing.prescription_id = {
      _id: row.presc_table_id,
      doctor_id: { _id: row.presc_doctor_id, user_id: { _id: null, first_name: row.doctor_first_name, last_name: row.doctor_last_name } }
    };
    if (row.pharma_first_name) {
      dispensing.pharmacist_id = { _id: row.pharmacist_id, first_name: row.pharma_first_name, last_name: row.pharma_last_name };
    }
    return dispensing;
  }

  static async getAll(page = 1, limit = 10, status = null, patientId = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (status) {
      whereClause += ' AND pd.status = ?';
      values.push(status);
    }
    if (patientId) {
      whereClause += ' AND pd.patient_id = ?';
      values.push(patientId);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT pd.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name,
             pr.id as presc_table_id, pr.doctor_id as presc_doctor_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             phu.first_name as pharma_first_name, phu.last_name as pharma_last_name
      FROM pharmacy_dispensing pd
      JOIN patients p ON pd.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN prescriptions pr ON pd.prescription_id = pr.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users phu ON pd.pharmacist_id = phu.id
      ${whereClause}
      ORDER BY pd.dispensing_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM pharmacy_dispensing pd ${whereClause}`, values);

    const dispensingRecords = rows.map(row => {
      const disp = this._rowToDispensing(row);
      disp.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name }
      };
      disp.prescription_id = {
        _id: row.presc_table_id,
        doctor_id: { _id: row.presc_doctor_id, user_id: { _id: null, first_name: row.doctor_first_name, last_name: row.doctor_last_name } }
      };
      if (row.pharma_first_name) {
        disp.pharmacist_id = { _id: row.pharmacist_id, first_name: row.pharma_first_name, last_name: row.pharma_last_name };
      }
      return disp;
    });

    return {
      dispensingRecords,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getByPatient(patientId, page = 1, limit = 10, status = null) {
    const pool = getPool();
    let whereClause = 'WHERE pd.patient_id = ?';
    const values = [patientId];

    if (status) {
      whereClause += ' AND pd.status = ?';
      values.push(status);
    }

    const offset = (page - 1) * limit;
    const [rows] = await pool.query(`
      SELECT pd.*,
             pr.id as presc_table_id, pr.doctor_id as presc_doctor_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name,
             phu.first_name as pharma_first_name, phu.last_name as pharma_last_name
      FROM pharmacy_dispensing pd
      JOIN prescriptions pr ON pd.prescription_id = pr.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      LEFT JOIN users phu ON pd.pharmacist_id = phu.id
      ${whereClause}
      ORDER BY pd.dispensing_date DESC
      LIMIT ? OFFSET ?
    `, [...values, limit, offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM pharmacy_dispensing pd ${whereClause}`, values);

    const dispensingRecords = rows.map(row => {
      const disp = this._rowToDispensing(row);
      disp.prescription_id = {
        _id: row.presc_table_id,
        doctor_id: { _id: row.presc_doctor_id, user_id: { _id: null, first_name: row.doctor_first_name, last_name: row.doctor_last_name } }
      };
      if (row.pharma_first_name) {
        disp.pharmacist_id = { _id: row.pharmacist_id, first_name: row.pharma_first_name, last_name: row.pharma_last_name };
      }
      return disp;
    });

    return {
      dispensingRecords,
      total: countRows[0].total,
      page,
      totalPages: Math.ceil(countRows[0].total / limit)
    };
  }

  static async getPendingPrescriptions() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT pr.*,
             p.id as patient_table_id, p.user_id as patient_user_id,
             pu.first_name as patient_first_name, pu.last_name as patient_last_name, pu.phone as patient_phone,
             d.id as doctor_table_id, d.user_id as doctor_user_id,
             du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON pr.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE pr.status = 'active'
        AND pr.id NOT IN (SELECT prescription_id FROM pharmacy_dispensing WHERE status = 'dispensed')
      ORDER BY pr.prescribed_date ASC
    `);

    const Prescription = require('./prescriptionModel');
    return rows.map(row => {
      const presc = Prescription._rowToPrescription(row);
      presc.patient_id = {
        _id: row.patient_table_id,
        user_id: { _id: row.patient_user_id, first_name: row.patient_first_name, last_name: row.patient_last_name, phone: row.patient_phone }
      };
      presc.doctor_id = {
        _id: row.doctor_table_id,
        user_id: { _id: row.doctor_user_id, first_name: row.doctor_first_name, last_name: row.doctor_last_name }
      };
      return presc;
    });
  }

  static async getStats(startDate = null, endDate = null) {
    const pool = getPool();
    let whereClause = 'WHERE 1=1';
    const values = [];

    if (startDate) {
      whereClause += ' AND dispensing_date >= ?';
      values.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND dispensing_date <= ?';
      values.push(endDate);
    }

    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count FROM pharmacy_dispensing ${whereClause} GROUP BY status`,
      values
    );
    const stats = {};
    rows.forEach(r => { stats[r.status] = r.count; });
    return stats;
  }

  static async getMedicationInventory() {
    const pool = getPool();
    const [rows] = await pool.query(`
      SELECT medication_name, COUNT(*) as total_dispensed, SUM(quantity_dispensed) as total_quantity
      FROM pharmacy_dispensing
      WHERE status = 'dispensed'
      GROUP BY medication_name
      ORDER BY total_quantity DESC
    `);

    return rows.map(r => ({
      medication_name: r.medication_name,
      total_dispensed: r.total_dispensed,
      total_quantity: r.total_quantity
    }));
  }
}

module.exports = PharmacyDispensing;
