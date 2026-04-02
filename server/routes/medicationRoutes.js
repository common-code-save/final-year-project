const express = require('express');
const { body } = require('express-validator');
const medicationController = require('../controllers/medicationController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

const createMedicationValidation = [
  body('name').notEmpty().withMessage('Medication name is required'),
  body('form').optional().isIn(['tablet', 'capsule', 'syrup', 'injection', 'inhaler', 'cream', 'drops', 'suspension', 'other']).withMessage('Invalid medication form'),
  body('stock_quantity').optional().isInt({ min: 0 }).withMessage('Invalid stock quantity'),
  body('unit_price').optional().isFloat({ min: 0 }).withMessage('Invalid unit price')
];

router.get('/', auth, medicationController.getAllMedications);
router.get('/active', auth, medicationController.getActiveMedications);
router.get('/low-stock', auth, medicationController.getLowStockMedications);
router.get('/expired', auth, medicationController.getExpiredMedications);
router.get('/:id', auth, medicationController.getMedicationById);
router.post('/', auth, createMedicationValidation, medicationController.createMedication);
router.put('/:id', auth, medicationController.updateMedication);
router.put('/:id/stock', auth, medicationController.updateStock);
router.delete('/:id', auth, medicationController.deleteMedication);

module.exports = router;
