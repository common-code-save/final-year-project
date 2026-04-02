const { validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const User = require('../models/userModel');
const AuditLog = require('../models/auditLogModel');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const result = await User.getAll();

        res.status(200).json({
            success: true,
            data: result.users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { user: user.toJSON() }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation errors',
                errors: errors.array()
            });
        }

        const { email, username, password, first_name, last_name, role, phone, address, date_of_birth, gender } = req.body;

        // Auto-capitalize first letter of first_name and last_name
        const capitalizeName = (name) => {
            if (!name) return name;
            return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
        };
        const formattedFirstName = capitalizeName(first_name);
        const formattedLastName = capitalizeName(last_name);

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Check if username is already taken
        if (username) {
            const existingUsername = await User.findByUsername(username);
            if (existingUsername) {
                return res.status(400).json({
                    success: false,
                    message: 'Username is already taken'
                });
            }
        }

        const user = await User.create({
            email,
            username,
            password,
            first_name: formattedFirstName,
            last_name: formattedLastName,
            role,
            phone,
            address,
            date_of_birth,
            gender,
            is_active: true,
            approval_status: 'approved'
        });

        const userObj = user.toJSON();

        try {
            await AuditLog.logActivity(req.user?._id, 'CREATE', 'users', userObj.id, null, { email, username, first_name: formattedFirstName, last_name: formattedLastName, role }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: userObj
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
const updateUser = async (req, res) => {
    try {
        const { first_name, last_name, username, email, password, phone, address, date_of_birth, gender, role, is_active } = req.body;

        const capitalizeName = (name) => {
            if (!name) return name;
            return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
        };

        const existingUser = await User.findById(req.params.id);
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const oldValues = existingUser.toJSON();

        const updateData = {};
        if (first_name !== undefined) updateData.first_name = capitalizeName(first_name);
        if (last_name !== undefined) updateData.last_name = capitalizeName(last_name);
        if (username !== undefined) updateData.username = username.trim();
        if (email !== undefined) updateData.email = email.toLowerCase().trim();
        if (phone !== undefined) updateData.phone = phone;
        if (address !== undefined) updateData.address = address;
        if (date_of_birth !== undefined) updateData.date_of_birth = date_of_birth;
        if (gender !== undefined) updateData.gender = gender;
        if (role !== undefined) updateData.role = role;
        if (is_active !== undefined) updateData.is_active = is_active;

        if (password && password.trim().length > 0) {
            const bcrypt = require('bcrypt');
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        try {
            const logAction = role !== undefined && role !== oldValues.role ? 'ROLE_CHANGE' : 'UPDATE';
            const newValues = user.toJSON();
            if (updateData.password) {
                newValues.password = '[REDACTED]';
            }
            await AuditLog.logActivity(req.user?._id, logAction, 'users', req.params.id, oldValues, newValues, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: { user: user.toJSON() }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        try {
            await AuditLog.logActivity(req.user?._id, 'DELETE', 'users', req.params.id, user.toJSON(), null, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private/Admin
const getUserStats = async (req, res) => {
    try {
        const stats = await User.getStats();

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

// @desc    Approve user
// @route   PATCH /api/users/:id/approve
// @access  Private/Admin
const approveUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await User.updateApprovalStatus(req.params.id, 'approved');
        await User.findByIdAndUpdate(req.params.id, { is_active: true });

        try {
            await AuditLog.logActivity(req.user?._id, 'APPROVE', 'users', req.params.id, { approval_status: user.approval_status, is_active: user.is_active }, { approval_status: 'approved', is_active: true }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'User approved and activated successfully',
            data: { id: req.params.id, approval_status: 'approved', is_active: true }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Reject user
// @route   PATCH /api/users/:id/reject
// @access  Private/Admin
const rejectUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await User.updateApprovalStatus(req.params.id, 'rejected');
        await User.findByIdAndUpdate(req.params.id, { is_active: false });

        try {
            await AuditLog.logActivity(req.user?._id, 'REJECT', 'users', req.params.id, { approval_status: user.approval_status, is_active: user.is_active }, { approval_status: 'rejected', is_active: false }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'User rejected and deactivated successfully',
            data: { id: req.params.id, approval_status: 'rejected', is_active: false }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get pending users
// @route   GET /api/users/pending
// @access  Private/Admin
const getPendingUsers = async (req, res) => {
    try {
        const users = await User.getByApprovalStatus('pending');

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Reset user password
// @route   POST /api/users/:id/reset-password
// @access  Private/Admin
const resetPassword = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate a temporary password
        const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';
        const hashedPassword = await bcrypt.hash(tempPassword, 10);
        await User.findByIdAndUpdate(req.params.id, { password: hashedPassword });

        try {
            await AuditLog.logActivity(req.user?._id, 'RESET_PASSWORD', 'users', req.params.id, null, { password_reset: true }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Password reset successfully',
            data: { tempPassword }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Upload profile picture
// @route   POST /api/users/:id/profile-picture
// @access  Private
const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const userId = req.params.id;
        const profilePicturePath = '/uploads/' + req.file.filename;

        const user = await User.findByIdAndUpdate(
            userId,
            { profile_picture: profilePicturePath },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile picture uploaded successfully',
            data: { profile_picture: profilePicturePath, user: user.toJSON() }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Toggle user active status
// @route   PATCH /api/users/:id/toggle-status
// @access  Private/Admin
const toggleStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const newStatus = !user.is_active;
        await User.findByIdAndUpdate(req.params.id, { is_active: newStatus });

        try {
            await AuditLog.logActivity(req.user?._id, newStatus ? 'ACTIVATE' : 'DEACTIVATE', 'users', req.params.id, { is_active: user.is_active }, { is_active: newStatus }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`,
            data: { id: user._id, is_active: newStatus }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update user approval status
// @route   PATCH /api/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: pending, approved, rejected'
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const updatedUser = await User.updateApprovalStatus(req.params.id, status);

        if (status === 'rejected') {
            await User.findByIdAndUpdate(req.params.id, { is_active: false });
        } else if (status === 'approved') {
            await User.findByIdAndUpdate(req.params.id, { is_active: true });
        }

        try {
            await AuditLog.logActivity(req.user?._id, status === 'approved' ? 'APPROVE' : status === 'rejected' ? 'REJECT' : 'UPDATE', 'users', req.params.id, { approval_status: user.approval_status }, { approval_status: status }, req);
        } catch (e) { console.log('Audit logging failed:', e.message); }

        res.status(200).json({
            success: true,
            message: `User status updated to ${status} successfully`,
            data: { user: updatedUser.toJSON() }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUserStats,
    approveUser,
    rejectUser,
    getPendingUsers,
    resetPassword,
    toggleStatus,
    uploadProfilePicture,
    updateUserStatus
};
