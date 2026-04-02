const express = require('express');
const { body } = require('express-validator');
const pharmacyController = require('../controllers/pharmacyController');
const auth = require('../middleware/authMiddleware');
const { isPharmacist } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createDispensingValidation = [
    body('prescription_id').notEmpty().withMessage('Valid prescription ID is required'),
    body('patient_id').notEmpty().withMessage('Valid patient ID is required'),
    body('medication_name').notEmpty().withMessage('Medication name is required'),
    body('quantity_dispensed').isInt({ min: 1 }).withMessage('Quantity dispensed must be a positive integer'),
    body('batch_number').optional().isString().withMessage('Batch number must be a string'),
    body('expiry_date').optional().isISO8601().withMessage('Valid expiry date is required'),
    body('notes').optional().isString().withMessage('Notes must be a string')
];

const updateDispensingValidation = [
    body('status').optional().isIn(['dispensed', 'partial', 'pending']).withMessage('Invalid status'),
    body('quantity_dispensed').optional().isInt({ min: 1 }).withMessage('Quantity dispensed must be a positive integer'),
    body('batch_number').optional().isString().withMessage('Batch number must be a string'),
    body('expiry_date').optional().isISO8601().withMessage('Valid expiry date is required'),
    body('notes').optional().isString().withMessage('Notes must be a string')
];

// Routes
router.get('/', auth, pharmacyController.getAllDispensingRecords);
router.get('/pending', auth, isPharmacist, pharmacyController.getPendingPrescriptions);
router.get('/inventory', auth, isPharmacist, pharmacyController.getMedicationInventory);
router.get('/stats', auth, pharmacyController.getDispensingStats);
router.get('/:id', auth, pharmacyController.getDispensingRecordById);
router.get('/patient/:patientId', auth, pharmacyController.getDispensingRecordsByPatient);
router.post('/', auth, isPharmacist, createDispensingValidation, pharmacyController.createDispensingRecord);
router.put('/:id', auth, updateDispensingValidation, pharmacyController.updateDispensingRecord);
router.put('/:id/dispense', auth, isPharmacist, pharmacyController.dispenseMedication);
router.delete('/:id', auth, pharmacyController.deleteDispensingRecord);

module.exports = router;
