const { validationResult } = require('express-validator');
const Medication = require('../models/medicationModel');
const AuditLog = require('../models/auditLogModel');

const getAllMedications = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', category } = req.query;
    const result = await Medication.getAll(parseInt(page), parseInt(limit), search, category);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMedicationById = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);
    if (!medication) {
      return res.status(404).json({ success: false, message: 'Medication not found' });
    }
    res.status(200).json({ success: true, data: { medication } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createMedication = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
    }

    const data = { ...req.body, added_by: req.user._id };
    const medication = await Medication.create(data);

    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'medications', medication._id, null, { name: medication.name }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Medication created successfully',
      data: { medication }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateMedication = async (req, res) => {
  try {
    const currentMed = await Medication.findById(req.params.id);
    if (!currentMed) {
      return res.status(404).json({ success: false, message: 'Medication not found' });
    }

    await Medication.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const medication = await Medication.findById(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'medications', req.params.id, currentMed.toObject(), req.body, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Medication updated successfully',
      data: { medication }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteMedication = async (req, res) => {
  try {
    const medication = await Medication.findByIdAndDelete(req.params.id);
    if (!medication) {
      return res.status(404).json({ success: false, message: 'Medication not found' });
    }

    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'medications', req.params.id, medication.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Medication deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getActiveMedications = async (req, res) => {
  try {
    const medications = await Medication.getActive();
    res.status(200).json({ success: true, data: { medications } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getLowStockMedications = async (req, res) => {
  try {
    const medications = await Medication.getLowStock();
    res.status(200).json({ success: true, data: { medications } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getExpiredMedications = async (req, res) => {
  try {
    const medications = await Medication.getExpired();
    res.status(200).json({ success: true, data: { medications } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateStock = async (req, res) => {
  try {
    const { quantity_change, type } = req.body;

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

    const medication = await Medication.findById(req.params.id);
    if (!medication) {
      return res.status(404).json({ success: false, message: 'Medication not found' });
    }

    const change = parseInt(quantity_change);
    const newQuantity = type === 'incoming'
      ? medication.stock_quantity + change
      : medication.stock_quantity - change;

    if (newQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock. Cannot reduce below zero.'
      });
    }

    await Medication.findByIdAndUpdate(req.params.id, { stock_quantity: newQuantity });
    const updated = await Medication.findById(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, type === 'incoming' ? 'STOCK_IN' : 'STOCK_OUT', 'medications', req.params.id,
        { stock_quantity: medication.stock_quantity },
        { stock_quantity: newQuantity, change, type }, req);
    } catch (e) { console.log('Audit logging failed:', e.message); }

    res.status(200).json({
      success: true,
      message: `Medication stock ${type === 'incoming' ? 'added' : 'removed'} successfully`,
      data: { medication: updated }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllMedications,
  getMedicationById,
  createMedication,
  updateMedication,
  deleteMedication,
  getActiveMedications,
  getLowStockMedications,
  getExpiredMedications,
  updateStock
};
