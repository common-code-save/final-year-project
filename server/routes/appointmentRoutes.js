const express = require('express');
const { body } = require('express-validator');
const appointmentController = require('../controllers/appointmentController');
const auth = require('../middleware/authMiddleware');
const { isDoctor, isPatient, isMedicalStaff, authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createAppointmentValidation = [
    body('patient_id').notEmpty().withMessage('Valid patient ID is required'),
    body('doctor_id').notEmpty().withMessage('Valid doctor ID is required'),
    body('appointment_date').isISO8601().withMessage('Valid appointment date is required'),
    body('reason').optional().isString().withMessage('Reason must be a string')
];

const updateAppointmentValidation = [
    body('status').optional().isIn(['pending', 'scheduled', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status'),
    body('appointment_date').optional().isISO8601().withMessage('Valid appointment date is required'),
    body('reason').optional().isString().withMessage('Reason must be a string'),
    body('notes').optional().isString().withMessage('Notes must be a string')
];

// Routes
router.get('/', auth, appointmentController.getAllAppointments);
router.get('/today', auth, appointmentController.getTodayAppointments);
router.get('/stats', auth, appointmentController.getAppointmentStats);
router.get('/:id', auth, appointmentController.getAppointmentById);
router.get('/patient/:patientId', auth, appointmentController.getAppointmentsByPatient);
router.post('/', auth, authorize('admin', 'doctor', 'nurse', 'patient'), createAppointmentValidation, appointmentController.createAppointment);
router.put('/:id', auth, updateAppointmentValidation, appointmentController.updateAppointment);
router.delete('/:id', auth, appointmentController.deleteAppointment);

module.exports = router;
