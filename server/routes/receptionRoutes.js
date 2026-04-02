const express = require('express');
const { body } = require('express-validator');
const receptionController = require('../controllers/receptionController');
const auth = require('../middleware/authMiddleware');
const { isReceptionist, isFrontDesk } = require('../middleware/roleMiddleware');

const router = express.Router();

// Dashboard
router.get('/dashboard', auth, isReceptionist, receptionController.getDashboard);

// Patient routes
router.post('/patients', auth, isReceptionist, receptionController.registerPatient);
router.get('/patients', auth, isReceptionist, receptionController.getPatients);
router.put('/patients/:id', auth, isReceptionist, receptionController.updatePatient);

// Appointment routes
router.post('/appointments', auth, isReceptionist, receptionController.createAppointment);
router.get('/appointments', auth, isReceptionist, receptionController.getAppointments);
router.put('/appointments/:id', auth, isReceptionist, receptionController.updateAppointment);
router.patch('/appointments/:id/cancel', auth, isReceptionist, receptionController.cancelAppointment);
router.get('/doctor-availability', auth, isReceptionist, receptionController.getDoctorAvailability);

// Check-in & Queue routes
router.post('/check-in', auth, isReceptionist, receptionController.checkInPatient);
router.get('/queue', auth, isReceptionist, receptionController.getQueue);
router.patch('/queue/:id/status', auth, isReceptionist, receptionController.updateQueueStatus);

// Billing routes
router.post('/billing', auth, isReceptionist, receptionController.createBill);
router.get('/billing', auth, isReceptionist, receptionController.getBilling);
router.get('/billing/stats', auth, isReceptionist, receptionController.getBillingStats);
router.patch('/billing/:id/pay', auth, isReceptionist, receptionController.recordPayment);

// Reports
router.get('/reports/daily', auth, isReceptionist, receptionController.getDailyReport);

// Doctors list for assignment
router.get('/doctors', auth, isReceptionist, receptionController.getDoctors);

// Visit finalization
router.post('/finalize-visit', auth, isReceptionist, receptionController.finalizeVisit);

module.exports = router;
