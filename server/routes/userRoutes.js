const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

// Validation rules
const createUserValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('username').notEmpty().withMessage('Username is required'),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number')
        .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/).withMessage('Password must contain at least one special character'),
    body('first_name').notEmpty().withMessage('First name is required'),
    body('last_name').notEmpty().withMessage('Last name is required'),
    body('role').isIn(['admin', 'doctor', 'nurse', 'patient', 'lab_technician', 'pharmacist', 'receptionist']).withMessage('Invalid role')
];

// Routes
router.get('/', auth, isAdmin, userController.getAllUsers);
router.get('/stats', auth, isAdmin, userController.getUserStats);
router.get('/pending', auth, isAdmin, userController.getPendingUsers);
router.get('/:id', auth, userController.getUserById);
router.post('/', auth, isAdmin, createUserValidation, userController.createUser);
router.post('/:id/reset-password', auth, isAdmin, userController.resetPassword);
router.put('/:id', auth, userController.updateUser);
router.post('/:id/profile-picture', auth, upload.single('profile_picture'), userController.uploadProfilePicture);
router.patch('/:id', auth, isAdmin, userController.updateUser);
router.patch('/:id/status', auth, isAdmin, userController.updateUserStatus);
router.patch('/:id/approve', auth, isAdmin, userController.approveUser);
router.patch('/:id/reject', auth, isAdmin, userController.rejectUser);
router.patch('/:id/toggle-status', auth, isAdmin, userController.toggleStatus);
router.delete('/:id', auth, isAdmin, userController.deleteUser);

module.exports = router;
