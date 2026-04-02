const express = require('express');
const { body } = require('express-validator');
const inventoryController = require('../controllers/inventoryController');
const auth = require('../middleware/authMiddleware');
const { isAdmin, isPharmacist } = require('../middleware/roleMiddleware');

const router = express.Router();

// Validation rules
const createItemValidation = [
    body('item_name').notEmpty().withMessage('Item name is required'),
    body('item_code').optional().isString().withMessage('Item code must be a string'),
    body('category').optional().isIn(['medication', 'equipment', 'supplies', 'consumable']).withMessage('Invalid category'),
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    body('unit').optional().isString().withMessage('Unit must be a string'),
    body('unit_price').optional().isFloat({ min: 0 }).withMessage('Unit price must be a non-negative number'),
    body('supplier').optional().isString().withMessage('Supplier must be a string'),
    body('batch_number').optional().isString().withMessage('Batch number must be a string'),
    body('expiry_date').optional().isISO8601().withMessage('Valid expiry date is required'),
    body('reorder_level').optional().isInt({ min: 0 }).withMessage('Reorder level must be a non-negative integer'),
    body('location').optional().isString().withMessage('Location must be a string')
];

const updateItemValidation = [
    body('item_name').optional().notEmpty().withMessage('Item name cannot be empty'),
    body('item_code').optional().isString().withMessage('Item code must be a string'),
    body('category').optional().isIn(['medication', 'equipment', 'supplies', 'consumable']).withMessage('Invalid category'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
    body('unit').optional().isString().withMessage('Unit must be a string'),
    body('unit_price').optional().isFloat({ min: 0 }).withMessage('Unit price must be a non-negative number'),
    body('supplier').optional().isString().withMessage('Supplier must be a string'),
    body('batch_number').optional().isString().withMessage('Batch number must be a string'),
    body('expiry_date').optional().isISO8601().withMessage('Valid expiry date is required'),
    body('reorder_level').optional().isInt({ min: 0 }).withMessage('Reorder level must be a non-negative integer'),
    body('status').optional().isIn(['in_stock', 'low_stock', 'out_of_stock', 'expired']).withMessage('Invalid status'),
    body('location').optional().isString().withMessage('Location must be a string')
];

// Routes - pharmacist can view all inventory
router.get('/stats', auth, inventoryController.getInventoryStats);
router.get('/low-stock', auth, inventoryController.getLowStockItems);
router.get('/expired', auth, inventoryController.getExpiredItems);
router.get('/', auth, inventoryController.getAllItems);
router.get('/:id', auth, inventoryController.getItemById);

// Routes - admin and pharmacist can create/update/delete inventory
router.post('/', auth, createItemValidation, inventoryController.createItem);
router.put('/:id', auth, updateItemValidation, inventoryController.updateItem);
router.put('/:id/stock', auth, inventoryController.updateStock);
router.delete('/:id', auth, inventoryController.deleteItem);

module.exports = router;
