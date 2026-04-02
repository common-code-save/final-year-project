const express = require('express');
const { body } = require('express-validator');
const diagnosisController = require('../controllers/diagnosisController');
const auth = require('../middleware/authMiddleware');
const { isDoctor, isDoctorOrNurse } = require('../middleware/roleMiddleware');

const router = express.Router();

const createDiagnosisValidation = [
  body('patient_id').notEmpty().withMessage('Patient ID is required'),
  body('diagnosis_name').notEmpty().withMessage('Diagnosis name is required'),
  body('type').optional().isIn(['primary', 'secondary', 'differential']).withMessage('Invalid diagnosis type'),
  body('status').optional().isIn(['active', 'resolved', 'chronic', 'ruled_out']).withMessage('Invalid status')
];

router.get('/', auth, diagnosisController.getAllDiagnoses);
router.get('/patient/:patientId', auth, diagnosisController.getDiagnosesByPatient);
router.get('/doctor/:doctorId', auth, diagnosisController.getDiagnosesByDoctor);
router.get('/:id', auth, diagnosisController.getDiagnosisById);
router.post('/', auth, isDoctor, createDiagnosisValidation, diagnosisController.createDiagnosis);
router.put('/:id', auth, isDoctor, diagnosisController.updateDiagnosis);
router.delete('/:id', auth, isDoctor, diagnosisController.deleteDiagnosis);

module.exports = router;
