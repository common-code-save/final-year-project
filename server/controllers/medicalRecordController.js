const { validationResult } = require('express-validator');
const MedicalRecord = require('../models/medicalRecordModel');
const AuditLog = require('../models/auditLogModel');

const getAllMedicalRecords = async (req, res) => {
  try {
    const { page = 1, limit = 10, patient_id, record_type } = req.query;
    const result = await MedicalRecord.getAll(parseInt(page), parseInt(limit), patient_id, record_type);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMedicalRecordById = async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdPopulated(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Medical record not found' });
    }
    res.status(200).json({ success: true, data: { medicalRecord: record } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createMedicalRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
    }

    const {
      patient_id, appointment_id, record_type,
      chief_complaint, history_of_present_illness, physical_examination,
      assessment, plan, notes, is_confidential
    } = req.body;

    let doctor_id = req.body.doctor_id;
    if (!doctor_id) {
      const { getPool } = require('../config/database');
      const pool = getPool();
      const [docRows] = await pool.query('SELECT id FROM doctors WHERE user_id = ?', [req.user._id]);
      if (docRows.length > 0) {
        doctor_id = docRows[0].id;
      }
    }

    if (!doctor_id) {
      return res.status(400).json({ success: false, message: 'Doctor profile not found' });
    }

    const record = await MedicalRecord.create({
      patient_id,
      doctor_id,
      appointment_id,
      record_type: record_type || 'consultation',
      chief_complaint,
      history_of_present_illness,
      physical_examination,
      assessment,
      plan,
      notes,
      is_confidential: is_confidential || false
    });

    const populatedRecord = await MedicalRecord.findByIdPopulated(record._id);

    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'medical_records', record._id, null, { chief_complaint, patient_id }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Medical record created successfully',
      data: { medicalRecord: populatedRecord }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateMedicalRecord = async (req, res) => {
  try {
    const allowedFields = [
      'record_type', 'chief_complaint', 'history_of_present_illness',
      'physical_examination', 'assessment', 'plan', 'notes', 'is_confidential'
    ];
    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const currentRecord = await MedicalRecord.findById(req.params.id);
    if (!currentRecord) {
      return res.status(404).json({ success: false, message: 'Medical record not found' });
    }

    await MedicalRecord.findByIdAndUpdate(req.params.id, updateData, { new: true });
    const populatedRecord = await MedicalRecord.findByIdPopulated(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'medical_records', req.params.id, currentRecord.toObject(), updateData, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Medical record updated successfully',
      data: { medicalRecord: populatedRecord }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteMedicalRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Medical record not found' });
    }

    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'medical_records', req.params.id, record.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Medical record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMedicalRecordsByPatient = async (req, res) => {
  try {
    const records = await MedicalRecord.getByPatient(req.params.patientId);
    res.status(200).json({ success: true, data: { medicalRecords: records } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMedicalRecordsByDoctor = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await MedicalRecord.getByDoctor(req.params.doctorId, parseInt(page), parseInt(limit));
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  getMedicalRecordsByPatient,
  getMedicalRecordsByDoctor
};
