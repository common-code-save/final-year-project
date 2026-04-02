const { validationResult } = require('express-validator');
const Appointment = require('../models/appointmentModel');
const AuditLog = require('../models/auditLogModel');
const Patient = require('../models/patientModel');
const notify = require('../utils/notify');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
const getAllAppointments = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, date } = req.query;

        const result = await Appointment.getAll(parseInt(page), parseInt(limit), status, date);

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

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdPopulated(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { appointment }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private/Medical Staff
const createAppointment = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { patient_id, doctor_id, appointment_date, reason, notes } = req.body;

        // Check doctor availability
        const isAvailable = await Appointment.checkDoctorAvailability(doctor_id, appointment_date);
        if (!isAvailable) {
            return res.status(400).json({
                success: false,
                message: 'Doctor is not available at this time'
            });
        }

        const appointment = await Appointment.create({
            patient_id,
            doctor_id,
            appointment_date,
            reason,
            notes
        });

        const populatedAppointment = await Appointment.findByIdPopulated(appointment._id);

        try {
            await AuditLog.logActivity(req.user?._id, 'CREATE', 'appointments', appointment._id, null, { patient_id, doctor_id, appointment_date, reason }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Send notification for new appointment
        try {
            const dateStr = new Date(appointment_date).toLocaleDateString();
            const patientName = populatedAppointment?.patient_name || `Patient #${patient_id}`;
            const doctorName = populatedAppointment?.doctor_name || `Doctor #${doctor_id}`;
            const patient = await Patient.findById(patient_id);
            const patientUserId = patient ? patient.user_id : null;
            await notify.newAppointment(appointment._id, patientName, doctorName, dateStr, patientUserId);
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'Appointment created successfully',
            data: { appointment: populatedAppointment }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
    try {
        const { status, appointment_date, reason, notes } = req.body;

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status, appointment_date, reason, notes },
            { new: true, runValidators: true }
        );

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        const populatedAppointment = await Appointment.findByIdPopulated(req.params.id);

        try {
            await AuditLog.logActivity(req.user?._id, 'UPDATE', 'appointments', req.params.id, null, { status, appointment_date, reason, notes }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Send notification for appointment update
        try {
            if (status) {
                const patientName = populatedAppointment?.patient_name || `Patient #${populatedAppointment?.patient_id}`;
                const patientId = populatedAppointment?.patient_id;
                let patientUserId = null;
                if (patientId) {
                    const patient = await Patient.findById(patientId);
                    patientUserId = patient ? patient.user_id : null;
                }
                await notify.appointmentUpdated(req.params.id, patientName, status, patientUserId);
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Appointment updated successfully',
            data: { appointment: populatedAppointment }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        try {
            await AuditLog.logActivity(req.user?._id, 'DELETE', 'appointments', req.params.id, appointment, null, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Appointment deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get appointments by patient
// @route   GET /api/appointments/patient/:patientId
// @access  Private
const getAppointmentsByPatient = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const result = await Appointment.getByPatient(req.params.patientId, parseInt(page), parseInt(limit), status);

        res.status(200).json({
            success: true,
            data: {
                appointments: result.appointments,
                total: result.total,
                page: result.page,
                totalPages: result.totalPages
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get today's appointments
// @route   GET /api/appointments/today
// @access  Private
const getTodayAppointments = async (req, res) => {
    try {
        const { doctor_id } = req.query;

        if (!doctor_id) {
            return res.status(400).json({
                success: false,
                message: 'Doctor ID is required'
            });
        }

        const appointments = await Appointment.getTodayAppointments(doctor_id);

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

// @desc    Get appointment statistics
// @route   GET /api/appointments/stats
// @access  Private
const getAppointmentStats = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const stats = await Appointment.getStats(start_date, end_date);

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
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    getAppointmentsByPatient,
    getTodayAppointments,
    getAppointmentStats
};
