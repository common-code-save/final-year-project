const { validationResult } = require('express-validator');
const Diagnosis = require('../models/diagnosisModel');
const AuditLog = require('../models/auditLogModel');

const getAllDiagnoses = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, patient_id } = req.query;
    const result = await Diagnosis.getAll(parseInt(page), parseInt(limit), status, patient_id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDiagnosisById = async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findByIdPopulated(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found' });
    }
    res.status(200).json({ success: true, data: { diagnosis } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createDiagnosis = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
    }

    const { patient_id, appointment_id, diagnosis_code, diagnosis_name, description, type, status, notes } = req.body;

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

    const diagnosisData = {
      patient_id,
      doctor_id,
      diagnosis_code,
      diagnosis_name,
      description,
      type: type || 'primary',
      status: status || 'active',
      notes
    };

    if (appointment_id) {
      diagnosisData.appointment_id = appointment_id;
    }

    const diagnosis = await Diagnosis.create(diagnosisData);

    const populatedDiagnosis = await Diagnosis.findByIdPopulated(diagnosis._id);

    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'diagnoses', diagnosis._id, null, { diagnosis_name, patient_id }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Diagnosis created successfully',
      data: { diagnosis: populatedDiagnosis }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateDiagnosis = async (req, res) => {
  try {
    const { diagnosis_code, diagnosis_name, description, type, status, notes } = req.body;

    const updateData = {};
    if (diagnosis_code !== undefined) updateData.diagnosis_code = diagnosis_code;
    if (diagnosis_name !== undefined) updateData.diagnosis_name = diagnosis_name;
    if (description !== undefined) updateData.description = description;
    if (type !== undefined) updateData.type = type;
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const currentDiagnosis = await Diagnosis.findById(req.params.id);
    if (!currentDiagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found' });
    }

    await Diagnosis.findByIdAndUpdate(req.params.id, updateData, { new: true });
    const populatedDiagnosis = await Diagnosis.findByIdPopulated(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'diagnoses', req.params.id, currentDiagnosis.toObject(), updateData, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Diagnosis updated successfully',
      data: { diagnosis: populatedDiagnosis }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteDiagnosis = async (req, res) => {
  try {
    const diagnosis = await Diagnosis.findByIdAndDelete(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({ success: false, message: 'Diagnosis not found' });
    }

    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'diagnoses', req.params.id, diagnosis.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Diagnosis deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDiagnosesByPatient = async (req, res) => {
  try {
    const diagnoses = await Diagnosis.getByPatient(req.params.patientId);
    res.status(200).json({ success: true, data: { diagnoses } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDiagnosesByDoctor = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await Diagnosis.getByDoctor(req.params.doctorId, parseInt(page), parseInt(limit));
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllDiagnoses,
  getDiagnosisById,
  createDiagnosis,
  updateDiagnosis,
  deleteDiagnosis,
  getDiagnosesByPatient,
  getDiagnosesByDoctor
};
