const { validationResult } = require('express-validator');
const Doctor = require('../models/doctorModel');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private
const getAllDoctors = async (req, res) => {
    try {
        const { page = 1, limit = 10, specialization } = req.query;

        const result = await Doctor.getAll(parseInt(page), parseInt(limit), specialization);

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

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Private
const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdWithUser(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { doctor }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new doctor
// @route   POST /api/doctors
// @access  Private/Admin
const createDoctor = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { user_id, license_number, specialization, department, years_experience, education, consultation_fee } = req.body;

        const doctor = await Doctor.create({
            user_id,
            license_number,
            specialization,
            department,
            years_experience,
            education,
            consultation_fee
        });

        const populatedDoctor = await Doctor.findByIdWithUser(doctor._id);

        res.status(201).json({
            success: true,
            message: 'Doctor created successfully',
            data: { doctor: populatedDoctor }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update doctor
// @route   PUT /api/doctors/:id
// @access  Private
const updateDoctor = async (req, res) => {
    try {
        const { license_number, specialization, department, years_experience, education, consultation_fee } = req.body;

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { license_number, specialization, department, years_experience, education, consultation_fee },
            { new: true, runValidators: true }
        );

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found'
            });
        }

        const populatedDoctor = await Doctor.findByIdWithUser(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Doctor updated successfully',
            data: { doctor: populatedDoctor }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get doctor's patients
// @route   GET /api/doctors/:id/patients
// @access  Private
const getDoctorPatients = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const result = await Doctor.getPatients(req.params.id, parseInt(page), parseInt(limit));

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

// @desc    Get doctor's appointments
// @route   GET /api/doctors/:id/appointments
// @access  Private
const getDoctorAppointments = async (req, res) => {
    try {
        const { date, status } = req.query;

        const appointments = await Doctor.getAppointments(req.params.id, date, status);

        res.status(200).json({
            success: true,
            data: { appointments }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get specializations
// @route   GET /api/doctors/specializations
// @access  Private
const getSpecializations = async (req, res) => {
    try {
        const specializations = await Doctor.getSpecializations();

        res.status(200).json({
            success: true,
            data: { specializations }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get current user's doctor record
// @route   GET /api/doctors/me
// @access  Private/Doctor
const getCurrentDoctor = async (req, res) => {
    try {
        const userId = req.user._id;
        let doctor = await Doctor.findByUserId(userId);

        if (!doctor) {
            doctor = await Doctor.create({
                user_id: userId,
                license_number: `LIC-${userId}-${Date.now()}`,
                specialization: req.user.specialization || 'General Practice',
                department: req.user.department || 'General Medicine',
                years_experience: 0,
                education: '',
                consultation_fee: 0
            });
        }

        res.status(200).json({
            success: true,
            data: { doctor }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    getDoctorPatients,
    getDoctorAppointments,
    getSpecializations,
    getCurrentDoctor
};
