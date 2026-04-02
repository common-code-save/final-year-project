const { validationResult } = require('express-validator');
const PharmacyDispensing = require('../models/pharmacyModel');
const AuditLog = require('../models/auditLogModel');
const Patient = require('../models/patientModel');
const notify = require('../utils/notify');

// @desc    Get all dispensing records
// @route   GET /api/pharmacy
// @access  Private
const getAllDispensingRecords = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, patient_id } = req.query;

        const result = await PharmacyDispensing.getAll(parseInt(page), parseInt(limit), status, patient_id);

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

// @desc    Get dispensing record by ID
// @route   GET /api/pharmacy/:id
// @access  Private
const getDispensingRecordById = async (req, res) => {
    try {
        const record = await PharmacyDispensing.findByIdPopulated(req.params.id);

        if (!record) {
            return res.status(404).json({
                success: false,
                message: 'Dispensing record not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { record }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new dispensing record
// @route   POST /api/pharmacy
// @access  Private/Pharmacist
const createDispensingRecord = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { prescription_id, patient_id, medication_name, quantity_dispensed, batch_number, expiry_date, notes } = req.body;
        const pharmacist_id = req.user._id;

        // Find matching medication and deduct stock
        const { getPool } = require('../config/database');
        const pool = getPool();
        const [medRows] = await pool.query(
            'SELECT * FROM medications WHERE name = ? AND is_active = TRUE LIMIT 1',
            [medication_name]
        );

        if (medRows.length > 0) {
            const med = medRows[0];
            if (med.stock_quantity < quantity_dispensed) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${medication_name}. Available: ${med.stock_quantity}, Requested: ${quantity_dispensed}`
                });
            }
            await pool.query(
                'UPDATE medications SET stock_quantity = stock_quantity - ? WHERE id = ?',
                [quantity_dispensed, med.id]
            );
        }

        const record = await PharmacyDispensing.create({
            prescription_id,
            patient_id,
            medication_name,
            quantity_dispensed,
            batch_number,
            expiry_date,
            pharmacist_id,
            status: 'dispensed',
            notes
        });

        // Update prescription status to completed
        if (prescription_id) {
            await pool.query('UPDATE prescriptions SET status = ? WHERE id = ?', ['completed', prescription_id]);
        }

        try {
            await AuditLog.logActivity(req.user._id, 'DISPENSE', 'pharmacy_dispensing', record._id, null,
                { medication_name, quantity_dispensed, patient_id, prescription_id }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Notify receptionist and patient that medication is ready
        try {
            const patient = await Patient.findById(patient_id);
            const patientName = patient ? `${patient.first_name} ${patient.last_name}` : `Patient #${patient_id}`;
            const patientUserId = patient ? patient.user_id : null;
            await notify.medicationReady(patientName, patient_id, patientUserId);
        } catch (e) { console.log('Medication ready notification failed:', e.message); }

        const populatedRecord = await PharmacyDispensing.findByIdPopulated(record._id);

        res.status(201).json({
            success: true,
            message: 'Dispensing record created successfully',
            data: { record: populatedRecord }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update dispensing record
// @route   PUT /api/pharmacy/:id
// @access  Private
const updateDispensingRecord = async (req, res) => {
    try {
        const { status, quantity_dispensed, batch_number, expiry_date, notes } = req.body;

        const record = await PharmacyDispensing.findByIdAndUpdate(
            req.params.id,
            { status, quantity_dispensed, batch_number, expiry_date, notes },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: 'Dispensing record not found'
            });
        }

        const populatedRecord = await PharmacyDispensing.findByIdPopulated(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Dispensing record updated successfully',
            data: { record: populatedRecord }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Dispense medication
// @route   PUT /api/pharmacy/:id/dispense
// @access  Private/Pharmacist
const dispenseMedication = async (req, res) => {
    try {
        const { quantity_dispensed, batch_number, expiry_date, notes } = req.body;
        const pharmacist_id = req.user._id;

        const existingRecord = await PharmacyDispensing.findById(req.params.id);
        if (!existingRecord) {
            return res.status(404).json({
                success: false,
                message: 'Dispensing record not found'
            });
        }

        const record = await PharmacyDispensing.findByIdAndUpdate(
            req.params.id,
            {
                pharmacist_id,
                quantity_dispensed,
                batch_number,
                expiry_date,
                notes,
                status: 'dispensed'
            },
            { new: true, runValidators: true }
        );

        // Deduct stock from medications table
        const { getPool } = require('../config/database');
        const pool = getPool();
        const [medRows] = await pool.query(
            'SELECT * FROM medications WHERE name = ? AND is_active = TRUE LIMIT 1',
            [record.medication_name]
        );

        if (medRows.length > 0 && quantity_dispensed) {
            const med = medRows[0];
            const newQty = med.stock_quantity - parseInt(quantity_dispensed);
            if (newQty >= 0) {
                await pool.query(
                    'UPDATE medications SET stock_quantity = ? WHERE id = ?',
                    [newQty, med.id]
                );
            }
        }

        // Update prescription status to completed
        if (record.prescription_id) {
            const prescId = typeof record.prescription_id === 'object' ? record.prescription_id._id : record.prescription_id;
            await pool.query('UPDATE prescriptions SET status = ? WHERE id = ?', ['completed', prescId]);
        }

        try {
            await AuditLog.logActivity(req.user._id, 'DISPENSE', 'pharmacy_dispensing', req.params.id, null,
                { medication_name: record.medication_name, quantity_dispensed }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Notify receptionist and patient that medication is ready
        try {
            const patient = await Patient.findById(record.patient_id);
            const patientName = patient ? `${patient.first_name} ${patient.last_name}` : `Patient #${record.patient_id}`;
            const patientUserId = patient ? patient.user_id : null;
            await notify.medicationReady(patientName, record.patient_id, patientUserId);
        } catch (e) { console.log('Medication ready notification failed:', e.message); }

        const populatedRecord = await PharmacyDispensing.findByIdPopulated(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Medication dispensed successfully',
            data: { record: populatedRecord }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete dispensing record
// @route   DELETE /api/pharmacy/:id
// @access  Private
const deleteDispensingRecord = async (req, res) => {
    try {
        const record = await PharmacyDispensing.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({
                success: false,
                message: 'Dispensing record not found'
            });
        }

        try {
            await AuditLog.logActivity(req.user._id, 'DELETE', 'pharmacy_dispensing', req.params.id, record.toObject(), null, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Dispensing record deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get dispensing records by patient
// @route   GET /api/pharmacy/patient/:patientId
// @access  Private
const getDispensingRecordsByPatient = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const result = await PharmacyDispensing.getByPatient(req.params.patientId, parseInt(page), parseInt(limit), status);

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

// @desc    Get pending prescriptions
// @route   GET /api/pharmacy/pending
// @access  Private/Pharmacist
const getPendingPrescriptions = async (req, res) => {
    try {
        const prescriptions = await PharmacyDispensing.getPendingPrescriptions();

        res.status(200).json({
            success: true,
            data: { prescriptions }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get dispensing statistics
// @route   GET /api/pharmacy/stats
// @access  Private
const getDispensingStats = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const stats = await PharmacyDispensing.getStats(start_date, end_date);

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

// @desc    Get medication inventory
// @route   GET /api/pharmacy/inventory
// @access  Private/Pharmacist
const getMedicationInventory = async (req, res) => {
    try {
        const inventory = await PharmacyDispensing.getMedicationInventory();

        res.status(200).json({
            success: true,
            data: { inventory }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllDispensingRecords,
    getDispensingRecordById,
    createDispensingRecord,
    updateDispensingRecord,
    dispenseMedication,
    deleteDispensingRecord,
    getDispensingRecordsByPatient,
    getPendingPrescriptions,
    getDispensingStats,
    getMedicationInventory
};
