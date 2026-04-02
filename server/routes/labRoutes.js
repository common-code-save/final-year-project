const express = require('express');
const { body } = require('express-validator');
const labController = require('../controllers/labController');
const auth = require('../middleware/authMiddleware');
const { isDoctor, isLabTechnician } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createLabTestValidation = [
    body('patient_id').notEmpty().withMessage('Valid patient ID is required'),
    body('doctor_id').notEmpty().withMessage('Valid doctor ID is required'),
    body('test_name').notEmpty().withMessage('Test name is required'),
    body('test_type').optional().isString().withMessage('Test type must be a string'),
    body('description').optional().isString().withMessage('Description must be a string')
];

const updateLabTestValidation = [
    body('status').optional().isIn(['ordered', 'sample_collected', 'processing', 'completed', 'cancelled']).withMessage('Invalid status'),
    body('results').optional().isString().withMessage('Results must be a string'),
    body('normal_range').optional().isString().withMessage('Normal range must be a string'),
    body('technician_id').optional().isString().withMessage('Valid technician ID is required')
];

// Routes
router.get('/', auth, labController.getAllLabTests);
router.get('/pending', auth, isLabTechnician, labController.getPendingLabTests);
router.get('/test-types', auth, labController.getTestTypes);
router.get('/stats', auth, labController.getLabTestStats);
router.get('/:id', auth, labController.getLabTestById);
router.get('/patient/:patientId', auth, labController.getLabTestsByPatient);
router.post('/', auth, isDoctor, createLabTestValidation, labController.createLabTest);
router.put('/:id', auth, updateLabTestValidation, labController.updateLabTest);
router.put('/:id/results', auth, isLabTechnician, labController.updateLabTestResults);
router.delete('/:id', auth, labController.deleteLabTest);

module.exports = router;
