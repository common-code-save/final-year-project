const { validationResult } = require('express-validator');
const LabTest = require('../models/labModel');
const AuditLog = require('../models/auditLogModel');
const Patient = require('../models/patientModel');
const Notification = require('../models/notificationModel');
const notify = require('../utils/notify');

// @desc    Get all lab tests
// @route   GET /api/lab
// @access  Private
const getAllLabTests = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, patient_id, doctor_id } = req.query;

        const result = await LabTest.getAll(parseInt(page), parseInt(limit), status, patient_id, doctor_id);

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

// @desc    Get lab test by ID
// @route   GET /api/lab/:id
// @access  Private
const getLabTestById = async (req, res) => {
    try {
        const labTest = await LabTest.findByIdPopulated(req.params.id);

        if (!labTest) {
            return res.status(404).json({
                success: false,
                message: 'Lab test not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { labTest }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new lab test
// @route   POST /api/lab
// @access  Private/Doctor
const createLabTest = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { patient_id, doctor_id, test_name, test_type, description } = req.body;

        const labTest = await LabTest.create({
            patient_id,
            doctor_id,
            test_name,
            test_type,
            description
        });

        const populatedLabTest = await LabTest.findByIdPopulated(labTest._id);

        try {
            await AuditLog.logActivity(req.user?._id, 'CREATE', 'lab_tests', labTest._id, null, { patient_id, doctor_id, test_name, test_type }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        // Send notification for new lab test
        try {
            const patientName = populatedLabTest?.patient_name || `Patient #${patient_id}`;
            const patient = await Patient.findById(patient_id);
            const patientUserId = patient ? patient.user_id : null;
            await notify.newLabTest(labTest._id, patientName, test_name, patientUserId);
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'Lab test created successfully',
            data: { labTest: populatedLabTest }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update lab test
// @route   PUT /api/lab/:id
// @access  Private
const updateLabTest = async (req, res) => {
    try {
        const { status, results, normal_range, technician_id } = req.body;

        const updateData = {};
        if (status) updateData.status = status;
        if (results) updateData.results = results;
        if (normal_range) updateData.normal_range = normal_range;
        if (technician_id) updateData.technician_id = technician_id;

        const labTest = await LabTest.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!labTest) {
            return res.status(404).json({
                success: false,
                message: 'Lab test not found'
            });
        }

        const populatedLabTest = await LabTest.findByIdPopulated(req.params.id);

        // Notify patient on status change
        try {
            if (status) {
                const patient = await Patient.findById(labTest.patient_id);
                const patientUserId = patient ? patient.user_id : null;
                if (patientUserId) {
                    const statusMessages = {
                        'ordered': 'Your lab test has been ordered',
                        'sample_collected': 'Sample has been collected for your lab test',
                        'processing': 'Your lab test is being processed',
                        'completed': 'Your lab test has been completed'
                    };
                    const message = statusMessages[status] || `Your lab test status has been updated to "${status}"`;
                    await Notification.createForUser(patientUserId, {
                        title: 'Lab Test Update',
                        message: `${message}: "${labTest.test_name}".`,
                        type: 'lab_result',
                        reference_type: 'lab_test',
                        reference_id: req.params.id
                    });
                }
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Lab test updated successfully',
            data: { labTest: populatedLabTest }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update lab test results
// @route   PUT /api/lab/:id/results
// @access  Private/Lab Technician
const updateLabTestResults = async (req, res) => {
    try {
        const { results, normal_range } = req.body;
        const technician_id = req.user._id;

        const labTest = await LabTest.findByIdAndUpdate(
            req.params.id,
            {
                results,
                normal_range,
                technician_id,
                status: 'completed',
                completed_date: new Date()
            },
            { new: true, runValidators: true }
        );

        if (!labTest) {
            return res.status(404).json({
                success: false,
                message: 'Lab test not found'
            });
        }

        const populatedLabTest = await LabTest.findByIdPopulated(req.params.id);

        // Send notification when lab results are ready
        try {
            const patientName = populatedLabTest?.patient_name || `Patient #${labTest.patient_id}`;
            const patient = await Patient.findById(labTest.patient_id);
            const patientUserId = patient ? patient.user_id : null;
            await notify.labResultsReady(req.params.id, patientName, labTest.test_name, patientUserId);
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Lab test results updated successfully',
            data: { labTest: populatedLabTest }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete lab test
// @route   DELETE /api/lab/:id
// @access  Private
const deleteLabTest = async (req, res) => {
    try {
        const labTest = await LabTest.findByIdAndDelete(req.params.id);

        if (!labTest) {
            return res.status(404).json({
                success: false,
                message: 'Lab test not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lab test deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get lab tests by patient
// @route   GET /api/lab/patient/:patientId
// @access  Private
const getLabTestsByPatient = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;

        const result = await LabTest.getByPatient(req.params.patientId, parseInt(page), parseInt(limit), status);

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

// @desc    Get pending lab tests
// @route   GET /api/lab/pending
// @access  Private/Lab Technician
const getPendingLabTests = async (req, res) => {
    try {
        const labTests = await LabTest.getPendingTests();

        res.status(200).json({
            success: true,
            data: { labTests }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get lab test statistics
// @route   GET /api/lab/stats
// @access  Private
const getLabTestStats = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const stats = await LabTest.getStats(start_date, end_date);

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

// @desc    Get test types
// @route   GET /api/lab/test-types
// @access  Private
const getTestTypes = async (req, res) => {
    try {
        const testTypes = await LabTest.getTestTypes();

        res.status(200).json({
            success: true,
            data: { testTypes }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllLabTests,
    getLabTestById,
    createLabTest,
    updateLabTest,
    updateLabTestResults,
    deleteLabTest,
    getLabTestsByPatient,
    getPendingLabTests,
    getLabTestStats,
    getTestTypes
};
