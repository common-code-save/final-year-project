const { validationResult } = require('express-validator');
const Inventory = require('../models/inventoryModel');
const AuditLog = require('../models/auditLogModel');
const notify = require('../utils/notify');

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Private
const getAllItems = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, status, search } = req.query;

        const result = await Inventory.getAll(parseInt(page), parseInt(limit), category, status, search);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get inventory item by ID
// @route   GET /api/inventory/:id
// @access  Private
const getItemById = async (req, res) => {
    try {
        const item = await Inventory.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { item }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new inventory item
// @route   POST /api/inventory
// @access  Private/Admin/Pharmacist
const createItem = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { item_name, item_code, category, description, quantity, unit, unit_price, supplier, batch_number, expiry_date, reorder_level, location } = req.body;
        const added_by = req.user._id;

        const item = await Inventory.create({
            item_name,
            item_code,
            category,
            description,
            quantity,
            unit,
            unit_price,
            supplier,
            batch_number,
            expiry_date,
            reorder_level,
            location,
            added_by
        });

        try {
            await AuditLog.logActivity(req.user._id, 'CREATE', 'inventory', item._id, null, { item_name, quantity, category }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'Inventory item created successfully',
            data: { item }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private/Admin/Pharmacist
const updateItem = async (req, res) => {
    try {
        const currentItem = await Inventory.findById(req.params.id);
        if (!currentItem) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        const { item_name, item_code, category, description, quantity, unit, unit_price, supplier, batch_number, expiry_date, reorder_level, status, location } = req.body;

        await Inventory.findByIdAndUpdate(
            req.params.id,
            { item_name, item_code, category, description, quantity, unit, unit_price, supplier, batch_number, expiry_date, reorder_level, status, location },
            { new: true }
        );

        const updatedItem = await Inventory.updateStatus(req.params.id);

        try {
            await AuditLog.logActivity(req.user._id, 'UPDATE', 'inventory', req.params.id, currentItem.toObject(), req.body, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Inventory item updated successfully',
            data: { item: updatedItem }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update stock quantity (incoming/outgoing)
// @route   PUT /api/inventory/:id/stock
// @access  Private/Pharmacist
const updateStock = async (req, res) => {
    try {
        const { quantity_change, type, notes } = req.body;

        if (!quantity_change || !type) {
            return res.status(400).json({
                success: false,
                message: 'quantity_change and type (incoming/outgoing) are required'
            });
        }

        if (!['incoming', 'outgoing'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Type must be "incoming" or "outgoing"'
            });
        }

        const item = await Inventory.findById(req.params.id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        const change = parseInt(quantity_change);
        const newQuantity = type === 'incoming'
            ? item.quantity + change
            : item.quantity - change;

        if (newQuantity < 0) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock. Cannot reduce below zero.'
            });
        }

        await Inventory.findByIdAndUpdate(req.params.id, { quantity: newQuantity });
        const updatedItem = await Inventory.updateStatus(req.params.id);

        try {
            await AuditLog.logActivity(req.user._id, type === 'incoming' ? 'STOCK_IN' : 'STOCK_OUT', 'inventory', req.params.id,
                { quantity: item.quantity },
                { quantity: newQuantity, change, type, notes }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Send notification for inventory update
        try {
            await notify.inventoryUpdated(item.item_name, newQuantity);
            if (updatedItem.status === 'low_stock' || newQuantity <= (item.reorder_level || 10)) {
                await notify.inventoryLowStock(item.item_name, newQuantity, item.reorder_level || 10);
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: `Stock ${type === 'incoming' ? 'added' : 'removed'} successfully`,
            data: { item: updatedItem }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private/Admin/Pharmacist
const deleteItem = async (req, res) => {
    try {
        const item = await Inventory.findByIdAndDelete(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        try {
            await AuditLog.logActivity(req.user._id, 'DELETE', 'inventory', req.params.id, item.toObject(), null, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Inventory item deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get inventory statistics
// @route   GET /api/inventory/stats
// @access  Private
const getInventoryStats = async (req, res) => {
    try {
        const stats = await Inventory.getStats();

        res.status(200).json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get low stock items
// @route   GET /api/inventory/low-stock
// @access  Private
const getLowStockItems = async (req, res) => {
    try {
        const items = await Inventory.getLowStockItems();

        res.status(200).json({
            success: true,
            data: { items }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get expired items
// @route   GET /api/inventory/expired
// @access  Private
const getExpiredItems = async (req, res) => {
    try {
        const items = await Inventory.getExpiredItems();

        res.status(200).json({
            success: true,
            data: { items }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllItems,
    getItemById,
    createItem,
    updateItem,
    updateStock,
    deleteItem,
    getInventoryStats,
    getLowStockItems,
    getExpiredItems
};
