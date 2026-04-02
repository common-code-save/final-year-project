const express = require('express');
const { body } = require('express-validator');
const prescriptionController = require('../controllers/prescriptionController');
const auth = require('../middleware/authMiddleware');
const { isDoctor, isPatient, isPharmacist } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createPrescriptionValidation = [
    body('patient_id').notEmpty().withMessage('Valid patient ID is required'),
    body('doctor_id').notEmpty().withMessage('Valid doctor ID is required'),
    body('medication_name').notEmpty().withMessage('Medication name is required'),
    body('dosage').notEmpty().withMessage('Dosage is required'),
    body('frequency').notEmpty().withMessage('Frequency is required'),
    body('duration').notEmpty().withMessage('Duration is required'),
    body('instructions').optional().isString().withMessage('Instructions must be a string')
];

const updatePrescriptionValidation = [
    body('status').optional().isIn(['active', 'completed', 'cancelled']).withMessage('Invalid status'),
    body('medication_name').optional().isString().withMessage('Medication name must be a string'),
    body('dosage').optional().isString().withMessage('Dosage must be a string'),
    body('frequency').optional().isString().withMessage('Frequency must be a string'),
    body('duration').optional().isString().withMessage('Duration must be a string'),
    body('instructions').optional().isString().withMessage('Instructions must be a string')
];

// Routes
router.get('/', auth, prescriptionController.getAllPrescriptions);
router.get('/active', auth, prescriptionController.getActivePrescriptions);
router.get('/stats', auth, prescriptionController.getPrescriptionStats);
router.get('/:id', auth, prescriptionController.getPrescriptionById);
router.get('/patient/:patientId', auth, prescriptionController.getPrescriptionsByPatient);
router.get('/doctor/:doctorId', auth, prescriptionController.getPrescriptionsByDoctor);
router.post('/', auth, isDoctor, createPrescriptionValidation, prescriptionController.createPrescription);
router.put('/:id', auth, updatePrescriptionValidation, prescriptionController.updatePrescription);
router.delete('/:id', auth, prescriptionController.deletePrescription);

module.exports = router;
