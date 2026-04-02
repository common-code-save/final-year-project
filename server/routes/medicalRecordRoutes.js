const express = require('express');
const { body } = require('express-validator');
const medicalRecordController = require('../controllers/medicalRecordController');
const auth = require('../middleware/authMiddleware');
const { isDoctor, isDoctorOrNurse } = require('../middleware/roleMiddleware');

const router = express.Router();

const createRecordValidation = [
  body('patient_id').notEmpty().withMessage('Patient ID is required'),
  body('record_type').optional().isIn(['consultation', 'admission', 'discharge', 'surgery', 'follow_up', 'emergency', 'lab_work', 'referral']).withMessage('Invalid record type')
];

router.get('/', auth, medicalRecordController.getAllMedicalRecords);
router.get('/patient/:patientId', auth, medicalRecordController.getMedicalRecordsByPatient);
router.get('/doctor/:doctorId', auth, medicalRecordController.getMedicalRecordsByDoctor);
router.get('/:id', auth, medicalRecordController.getMedicalRecordById);
router.post('/', auth, isDoctor, createRecordValidation, medicalRecordController.createMedicalRecord);
router.put('/:id', auth, isDoctor, medicalRecordController.updateMedicalRecord);
router.delete('/:id', auth, isDoctor, medicalRecordController.deleteMedicalRecord);

module.exports = router;
