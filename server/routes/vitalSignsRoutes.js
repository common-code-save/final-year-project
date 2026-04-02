const express = require('express');
const { body } = require('express-validator');
const vitalSignsController = require('../controllers/vitalSignsController');
const auth = require('../middleware/authMiddleware');
const { isDoctorOrNurse, isNurse } = require('../middleware/roleMiddleware');

const router = express.Router();

const createVitalsValidation = [
  body('patient_id').notEmpty().withMessage('Patient ID is required'),
  body('blood_pressure_systolic').optional().isInt({ min: 40, max: 300 }).withMessage('Invalid systolic BP'),
  body('blood_pressure_diastolic').optional().isInt({ min: 20, max: 200 }).withMessage('Invalid diastolic BP'),
  body('heart_rate').optional().isInt({ min: 20, max: 300 }).withMessage('Invalid heart rate'),
  body('temperature').optional().isFloat({ min: 90, max: 115 }).withMessage('Invalid temperature'),
  body('oxygen_saturation').optional().isFloat({ min: 0, max: 100 }).withMessage('Invalid oxygen saturation'),
  body('respiratory_rate').optional().isInt({ min: 5, max: 60 }).withMessage('Invalid respiratory rate'),
  body('weight').optional().isFloat({ min: 0.5, max: 500 }).withMessage('Invalid weight'),
  body('height').optional().isFloat({ min: 10, max: 300 }).withMessage('Invalid height')
];

router.get('/', auth, vitalSignsController.getAllVitalSigns);
router.get('/:id', auth, vitalSignsController.getVitalSignsById);
router.get('/patient/:patientId', auth, vitalSignsController.getVitalSignsByPatient);
router.post('/', auth, isDoctorOrNurse, createVitalsValidation, vitalSignsController.createVitalSigns);
router.put('/:id', auth, isDoctorOrNurse, vitalSignsController.updateVitalSigns);
router.delete('/:id', auth, vitalSignsController.deleteVitalSigns);

module.exports = router;
