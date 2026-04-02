const express = require('express');
const { body } = require('express-validator');
const doctorController = require('../controllers/doctorController');
const auth = require('../middleware/authMiddleware');
const { isAdmin, isDoctor } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createDoctorValidation = [
    body('user_id').notEmpty().withMessage('Valid user ID is required'),
    body('license_number').notEmpty().withMessage('License number is required'),
    body('specialization').notEmpty().withMessage('Specialization is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('years_experience').isInt({ min: 0 }).withMessage('Years of experience must be a positive integer'),
    body('consultation_fee').isFloat({ min: 0 }).withMessage('Consultation fee must be a positive number')
];

// Routes
router.get('/', auth, doctorController.getAllDoctors);
router.get('/specializations', auth, doctorController.getSpecializations);
router.get('/me', auth, isDoctor, doctorController.getCurrentDoctor);
router.get('/:id', auth, doctorController.getDoctorById);
router.get('/:id/patients', auth, doctorController.getDoctorPatients);
router.get('/:id/appointments', auth, doctorController.getDoctorAppointments);
router.post('/', auth, isAdmin, createDoctorValidation, doctorController.createDoctor);
router.put('/:id', auth, doctorController.updateDoctor);

module.exports = router;
