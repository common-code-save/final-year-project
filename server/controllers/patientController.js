const { body, validationResult } = require('express-validator');
const Patient = require('../models/patientModel');
const AuditLog = require('../models/auditLogModel');
const notify = require('../utils/notify');

// Get all patients
const getAllPatients = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const result = await Patient.getAll(parseInt(page), parseInt(limit), search);

    res.json({
      success: true,
      data: result.patients,
      pagination: {
        page: result.page,
        limit: parseInt(limit),
        total: result.total,
        pages: result.totalPages
      }
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get patient by ID
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Create new patient (student)
const createPatient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      mrn,
      first_name,
      last_name,
      age,
      gender,
      campus,
      department,
      dorm_no,
      block_no,
      phone,
      email,
      student_id
    } = req.body;

    // Check if MRN already exists
    if (mrn) {
      const existingPatient = await Patient.findOne({ mrn });
      if (existingPatient) {
        return res.status(400).json({
          success: false,
          message: 'Patient with this MRN already exists'
        });
      }
    }

    // Check if Student ID already exists
    if (student_id) {
      const existingStudent = await Patient.findOne({ student_id });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'A student with this Student ID already exists'
        });
      }
    }

    const patient = await Patient.create({
      mrn,
      first_name,
      last_name,
      age: age ? parseInt(age) : null,
      gender,
      campus,
      department,
      dorm_no,
      block_no,
      phone,
      email,
      student_id
    });

    // Log activity
    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'patients', patient._id, null, { mrn, first_name, last_name, student_id }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    // Send notification for new patient registration
    try {
      await notify.newPatientRegistration(`${first_name} ${last_name}`, patient._id);
    } catch (e) {
      console.log('Notification failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: {
        id: patient._id,
        mrn: patient.mrn,
        first_name: patient.first_name,
        last_name: patient.last_name,
        student_id: patient.student_id
      }
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Get current patient data for audit
    const currentPatient = await Patient.findById(req.params.id);
    if (!currentPatient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const allowedFields = ['mrn', 'first_name', 'last_name', 'age', 'gender', 'campus', 'department', 'dorm_no', 'block_no', 'phone', 'email', 'student_id'];
    const updateData = {};

    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key) && req.body[key] !== undefined) {
        if (key === 'age') {
          updateData[key] = req.body[key] ? parseInt(req.body[key]) : null;
        } else {
          updateData[key] = req.body[key];
        }
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    await Patient.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });

    // Log activity
    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'patients', req.params.id, currentPatient.toObject(), req.body, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.json({
      success: true,
      message: 'Patient updated successfully'
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    const currentPatient = await Patient.findById(req.params.id);
    if (!currentPatient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    await Patient.findByIdAndDelete(req.params.id);

    // Log activity
    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'patients', req.params.id, currentPatient.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get patient medical records
const getPatientMedicalRecords = async (req, res) => {
  try {
    const { id } = req.params;
    const { getPool } = require('../config/database');
    const pool = getPool();

    const [appointments] = await pool.query(`
      SELECT a.*, du.first_name as doctor_first_name, du.last_name as doctor_last_name, d.specialization
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC
    `, [id]);

    const [prescriptions] = await pool.query(`
      SELECT p.*, du.first_name as doctor_first_name, du.last_name as doctor_last_name
      FROM prescriptions p
      JOIN doctors d ON p.doctor_id = d.id
      LEFT JOIN users du ON d.user_id = du.id
      WHERE p.patient_id = ?
      ORDER BY p.created_at DESC
    `, [id]);

    const [labTests] = await pool.query(`
      SELECT lt.*, u.first_name as ordered_by_first_name, u.last_name as ordered_by_last_name
      FROM lab_tests lt
      LEFT JOIN users u ON lt.ordered_by = u.id
      WHERE lt.patient_id = ?
      ORDER BY lt.created_at DESC
    `, [id]);

    res.json({
      success: true,
      data: {
        appointments,
        prescriptions,
        labTests
      }
    });
  } catch (error) {
    console.error('Get patient medical records error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get patient appointments
const getPatientAppointments = async (req, res) => {
  try {
    const Appointment = require('../models/appointmentModel');
    const { page = 1, limit = 20 } = req.query;
    const result = await Appointment.getByPatient(req.params.id, parseInt(page), parseInt(limit));

    res.json({
      success: true,
      data: result.appointments,
      pagination: {
        page: result.page,
        limit: parseInt(limit),
        total: result.total,
        pages: result.totalPages
      }
    });
  } catch (error) {
    console.error('Get patient appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get patient by user ID
const getPatientByUserId = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user_id: req.params.userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found for this user'
      });
    }

    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Get patient by user ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get full patient data (unified endpoint for patient dashboard)
const getFullPatientData = async (req, res) => {
  try {
    const { id } = req.params;
    const { getPool } = require('../config/database');
    const pool = getPool();

    // Get patient info
    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Fetch all related data in parallel
    const [appointments, medicalRecords, diagnoses, prescriptions, labTests, vitalSigns, pharmacyDispensing] = await Promise.all([
      // Appointments with doctor info
      pool.query(`
        SELECT a.*, 
          d.specialization as doctor_specialization,
          du.first_name as doctor_first_name, du.last_name as doctor_last_name
        FROM appointments a
        LEFT JOIN doctors d ON a.doctor_id = d.id
        LEFT JOIN users du ON d.user_id = du.id
        WHERE a.patient_id = ?
        ORDER BY a.appointment_date DESC
      `, [id]).then(([rows]) => rows),

      // Medical records with doctor info
      pool.query(`
        SELECT mr.*,
          du.first_name as doctor_first_name, du.last_name as doctor_last_name,
          d.specialization as doctor_specialization
        FROM medical_records mr
        LEFT JOIN doctors d ON mr.doctor_id = d.id
        LEFT JOIN users du ON d.user_id = du.id
        WHERE mr.patient_id = ?
        ORDER BY mr.created_at DESC
      `, [id]).then(([rows]) => rows),

      // Diagnoses with doctor info
      pool.query(`
        SELECT dg.*,
          du.first_name as doctor_first_name, du.last_name as doctor_last_name
        FROM diagnoses dg
        LEFT JOIN doctors d ON dg.doctor_id = d.id
        LEFT JOIN users du ON d.user_id = du.id
        WHERE dg.patient_id = ?
        ORDER BY dg.diagnosed_date DESC
      `, [id]).then(([rows]) => rows),

      // Prescriptions with doctor info
      pool.query(`
        SELECT p.*,
          du.first_name as doctor_first_name, du.last_name as doctor_last_name
        FROM prescriptions p
        LEFT JOIN doctors d ON p.doctor_id = d.id
        LEFT JOIN users du ON d.user_id = du.id
        WHERE p.patient_id = ?
        ORDER BY p.created_at DESC
      `, [id]).then(([rows]) => rows),

      // Lab tests with doctor and technician info
      pool.query(`
        SELECT lt.*,
          du.first_name as doctor_first_name, du.last_name as doctor_last_name,
          tu.first_name as technician_first_name, tu.last_name as technician_last_name
        FROM lab_tests lt
        LEFT JOIN doctors d ON lt.doctor_id = d.id
        LEFT JOIN users du ON d.user_id = du.id
        LEFT JOIN users tu ON lt.technician_id = tu.id
        WHERE lt.patient_id = ?
        ORDER BY lt.ordered_date DESC
      `, [id]).then(([rows]) => rows),

      // Vital signs with recorder info
      pool.query(`
        SELECT vs.*,
          u.first_name as recorded_by_first_name, u.last_name as recorded_by_last_name
        FROM vital_signs vs
        LEFT JOIN users u ON vs.recorded_by = u.id
        WHERE vs.patient_id = ?
        ORDER BY vs.recorded_at DESC
      `, [id]).then(([rows]) => rows),

      // Pharmacy dispensing records
      pool.query(`
        SELECT pd.*,
          u.first_name as pharmacist_first_name, u.last_name as pharmacist_last_name
        FROM pharmacy_dispensing pd
        LEFT JOIN users u ON pd.pharmacist_id = u.id
        WHERE pd.patient_id = ?
        ORDER BY pd.dispensed_date DESC
      `, [id]).then(([rows]) => rows)
    ]);

    res.json({
      success: true,
      data: {
        patient,
        appointments,
        medical_records: medicalRecords,
        diagnoses,
        prescriptions,
        lab_tests: labTests,
        vital_signs: vitalSigns,
        pharmacy_dispensing: pharmacyDispensing
      }
    });
  } catch (error) {
    console.error('Get full patient data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  getPatientByUserId,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientMedicalRecords,
  getPatientAppointments,
  getFullPatientData
};
