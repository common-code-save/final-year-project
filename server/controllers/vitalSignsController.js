const { body, validationResult } = require('express-validator');
const VitalSigns = require('../models/vitalSignsModel');
const AuditLog = require('../models/auditLogModel');
const Patient = require('../models/patientModel');
const Appointment = require('../models/appointmentModel');
const Doctor = require('../models/doctorModel');
const notify = require('../utils/notify');

const getAllVitalSigns = async (req, res) => {
  try {
    const { page = 1, limit = 10, patient_id } = req.query;
    const result = await VitalSigns.getAll(parseInt(page), parseInt(limit), patient_id);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVitalSignsById = async (req, res) => {
  try {
    const vitals = await VitalSigns.findByIdPopulated(req.params.id);
    if (!vitals) {
      return res.status(404).json({ success: false, message: 'Vital signs record not found' });
    }
    res.status(200).json({ success: true, data: { vitalSigns: vitals } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createVitalSigns = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
    }

    const {
      patient_id, blood_pressure_systolic, blood_pressure_diastolic,
      heart_rate, temperature, temperature_unit, oxygen_saturation,
      respiratory_rate, weight, height, notes
    } = req.body;

    const recorded_by = req.user._id;

    const vitals = await VitalSigns.create({
      patient_id,
      recorded_by,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      heart_rate,
      temperature,
      temperature_unit: temperature_unit || 'F',
      oxygen_saturation,
      respiratory_rate,
      weight,
      height,
      notes
    });

    const populatedVitals = await VitalSigns.findByIdPopulated(vitals._id);

    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'vital_signs', vitals._id, null, populatedVitals.toObject(), req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    // Notify doctor that patient is ready for consultation
    try {
      const patient = await Patient.findById(patient_id);
      const patientName = patient ? `${patient.first_name} ${patient.last_name}` : `Patient #${patient_id}`;

      // Find the most recent appointment to get the assigned doctor
      const { getPool } = require('../config/database');
      const pool = getPool();
      const [apptRows] = await pool.query(
        `SELECT doctor_id FROM appointments WHERE patient_id = ? AND status IN ('scheduled', 'confirmed') ORDER BY created_at DESC LIMIT 1`,
        [patient_id]
      );

      let doctorUserId = null;
      if (apptRows.length > 0 && apptRows[0].doctor_id) {
        const doctor = await Doctor.findById(apptRows[0].doctor_id);
        if (doctor) doctorUserId = doctor.user_id;
      }

      await notify.vitalsRecorded(patientName, patient_id, doctorUserId);
    } catch (e) {
      console.log('Vitals notification failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Vital signs recorded successfully',
      data: { vitalSigns: populatedVitals }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateVitalSigns = async (req, res) => {
  try {
    const {
      blood_pressure_systolic, blood_pressure_diastolic,
      heart_rate, temperature, temperature_unit, oxygen_saturation,
      respiratory_rate, weight, height, notes
    } = req.body;

    const updateData = {};
    if (blood_pressure_systolic !== undefined) updateData.blood_pressure_systolic = blood_pressure_systolic;
    if (blood_pressure_diastolic !== undefined) updateData.blood_pressure_diastolic = blood_pressure_diastolic;
    if (heart_rate !== undefined) updateData.heart_rate = heart_rate;
    if (temperature !== undefined) updateData.temperature = temperature;
    if (temperature_unit !== undefined) updateData.temperature_unit = temperature_unit;
    if (oxygen_saturation !== undefined) updateData.oxygen_saturation = oxygen_saturation;
    if (respiratory_rate !== undefined) updateData.respiratory_rate = respiratory_rate;
    if (weight !== undefined) updateData.weight = weight;
    if (height !== undefined) updateData.height = height;
    if (notes !== undefined) updateData.notes = notes;

    const currentVitals = await VitalSigns.findById(req.params.id);
    if (!currentVitals) {
      return res.status(404).json({ success: false, message: 'Vital signs record not found' });
    }

    await VitalSigns.findByIdAndUpdate(req.params.id, updateData, { new: true });
    const populatedVitals = await VitalSigns.findByIdPopulated(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'vital_signs', req.params.id, currentVitals.toObject(), updateData, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Vital signs updated successfully',
      data: { vitalSigns: populatedVitals }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteVitalSigns = async (req, res) => {
  try {
    const vitals = await VitalSigns.findByIdAndDelete(req.params.id);
    if (!vitals) {
      return res.status(404).json({ success: false, message: 'Vital signs record not found' });
    }

    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'vital_signs', req.params.id, vitals.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Vital signs record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVitalSignsByPatient = async (req, res) => {
  try {
    const vitals = await VitalSigns.getByPatient(req.params.patientId);
    res.status(200).json({ success: true, data: { vitalSigns: vitals } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllVitalSigns,
  getVitalSignsById,
  createVitalSigns,
  updateVitalSigns,
  deleteVitalSigns,
  getVitalSignsByPatient
};
