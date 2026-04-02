const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Validation rules
const createPatientValidation = [
  body('mrn').notEmpty().withMessage('MRN is required'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('dateOfBirth').isISO8601().withMessage('Please provide a valid date of birth'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().isString().withMessage('Please provide a valid phone number'),
  body('bloodType').optional().isLength({ min: 1, max: 5 }).withMessage('Invalid blood type'),
  body('emergencyContactName').optional().notEmpty().withMessage('Emergency contact name is required'),
  body('emergencyContactPhone').optional().isString().withMessage('Please provide a valid emergency contact phone')
];

const updatePatientValidation = [
  body('mrn').optional().notEmpty().withMessage('MRN cannot be empty'),
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('dateOfBirth').optional().isISO8601().withMessage('Please provide a valid date of birth'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().isString().withMessage('Please provide a valid phone number')
];

// Routes
router.get('/', authenticateToken, requireRole(['admin', 'doctor', 'nurse', 'lab_technician']), patientController.getAllPatients);
router.get('/user/:userId', authenticateToken, patientController.getPatientByUserId);
router.get('/:id', authenticateToken, patientController.getPatientById);
router.post('/', authenticateToken, requireRole(['admin', 'nurse']), createPatientValidation, patientController.createPatient);
router.put('/:id', authenticateToken, updatePatientValidation, patientController.updatePatient);
router.delete('/:id', authenticateToken, requireRole(['admin']), patientController.deletePatient);
router.get('/:id/full-data', authenticateToken, patientController.getFullPatientData);
router.get('/:id/medical-records', authenticateToken, patientController.getPatientMedicalRecords);
router.get('/:id/appointments', authenticateToken, patientController.getPatientAppointments);

module.exports = router;
