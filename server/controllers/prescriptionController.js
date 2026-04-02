const { validationResult } = require('express-validator');
const Prescription = require('../models/prescriptionModel');
const AuditLog = require('../models/auditLogModel');
const Patient = require('../models/patientModel');
const notify = require('../utils/notify');

// @desc    Get all prescriptions
// @route   GET /api/prescriptions
// @access  Private
const getAllPrescriptions = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, patient_id } = req.query;

        const result = await Prescription.getAll(parseInt(page), parseInt(limit), status, patient_id);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
const getPrescriptionById = async (req, res) => {
    try {
        const prescription = await Prescription.findByIdPopulated(req.params.id);

        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { prescription }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new prescription
// @route   POST /api/prescriptions
// @access  Private/Doctor
const createPrescription = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { patient_id, doctor_id, medication_name, dosage, frequency, duration, instructions } = req.body;

        const prescription = await Prescription.create({
            patient_id,
            doctor_id,
            medication_name,
            dosage,
            frequency,
            duration,
            instructions
        });

        const populatedPrescription = await Prescription.findByIdPopulated(prescription._id);

        try {
            await AuditLog.logActivity(req.user?._id, 'CREATE', 'prescriptions', prescription._id, null, { patient_id, doctor_id, medication_name, dosage, frequency, duration }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Send notification for new prescription
        try {
            const patientName = populatedPrescription?.patient_name || `Patient #${patient_id}`;
            const doctorName = populatedPrescription?.doctor_name || `Doctor #${doctor_id}`;
            const patient = await Patient.findById(patient_id);
            const patientUserId = patient ? patient.user_id : null;
            await notify.newPrescription(prescription._id, patientName, medication_name, doctorName, patientUserId);
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'Prescription created successfully',
            data: { prescription: populatedPrescription }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update prescription
// @route   PUT /api/prescriptions/:id
// @access  Private
const updatePrescription = async (req, res) => {
    try {
        const { status, medication_name, dosage, frequency, duration, instructions } = req.body;

        const prescription = await Prescription.findByIdAndUpdate(
            req.params.id,
            { status, medication_name, dosage, frequency, duration, instructions },
            { new: true, runValidators: true }
        );

        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found'
            });
        }

        const populatedPrescription = await Prescription.findByIdPopulated(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Prescription updated successfully',
            data: { prescription: populatedPrescription }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete prescription
// @route   DELETE /api/prescriptions/:id
// @access  Private
const deletePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findByIdAndDelete(req.params.id);

        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Prescription deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get prescriptions by patient
// @route   GET /api/prescriptions/patient/:patientId
// @access  Private
const getPrescriptionsByPatient = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const result = await Prescription.getByPatient(req.params.patientId, parseInt(page), parseInt(limit), status);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get prescriptions by doctor
// @route   GET /api/prescriptions/doctor/:doctorId
// @access  Private
const getPrescriptionsByDoctor = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const result = await Prescription.getByDoctor(req.params.doctorId, parseInt(page), parseInt(limit), status);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get active prescriptions
// @route   GET /api/prescriptions/active
// @access  Private
const getActivePrescriptions = async (req, res) => {
    try {
        const { patient_id } = req.query;

        if (!patient_id) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID is required'
            });
        }

        const prescriptions = await Prescription.getActivePrescriptions(patient_id);

        res.status(200).json({
            success: true,
            data: { prescriptions }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get prescription statistics
// @route   GET /api/prescriptions/stats
// @access  Private
const getPrescriptionStats = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const stats = await Prescription.getStats(start_date, end_date);

        res.status(200).json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllPrescriptions,
    getPrescriptionById,
    createPrescription,
    updatePrescription,
    deletePrescription,
    getPrescriptionsByPatient,
    getPrescriptionsByDoctor,
    getActivePrescriptions,
    getPrescriptionStats
};
