const { validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const AuditLog = require('../models/auditLogModel');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// User login
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { username, password } = req.body;
    console.log('Login attempt for:', username);

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Check if any users exist at all
    const userCount = await User.countDocuments();
    console.log('Total users in database:', userCount);
    if (userCount === 0) {
      return res.status(401).json({
        success: false,
        message: 'No users in database. Please run: cd server && npm run seed'
      });
    }

    // Find user by email or username
    const user = await User.findByEmailOrUsername(username);

    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    console.log('User found:', user.email, 'role:', user.role);

    // Check if user is active
    if (user.is_active === false) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact an administrator.'
      });
    }

    // Check if user is rejected
    if (user.approval_status === 'rejected') {
      return res.status(401).json({
        success: false,
        message: 'Your account has been rejected. Please contact an administrator.'
      });
    }

    // Check if user is pending approval
    if (user.approval_status === 'pending') {
      return res.status(401).json({
        success: false,
        message: 'Your account is pending approval. Please wait for an administrator to approve your account.'
      });
    }

    // Verify password field exists
    if (!user.password) {
      console.error('Password field missing from user document');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error'
      });
    }

    // Compare password using bcrypt directly
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password comparison result:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Password mismatch for user:', user.email);
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    // Log activity
    try {
      await AuditLog.logActivity(user._id, 'LOGIN', 'users', user._id, null, { username }, req);
    } catch (error) {
      console.log('Audit logging not available, continuing...');
    }

    // Remove password from response
    const userObj = user.toJSON();

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userObj,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Forgot password - verify email exists
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    res.json({
      success: true,
      message: 'Email verified. You can now reset your password.',
      data: { email: user.email }
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Reset password with email verification
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password are required'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain uppercase, lowercase, number, and special character'
      });
    }

    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(user._id, { password: hashedPassword });

    res.json({
      success: true,
      message: 'Password reset successfully. You can now login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Logout (client-side token removal)
const logout = async (req, res) => {
  try {
    const userId = req.user._id;

    try {
      await AuditLog.logActivity(userId, 'LOGOUT', 'users', userId, null, { action: 'User logged out' }, req);
    } catch (error) {
      console.log('Audit logging not available, continuing...');
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  login,
  getProfile,
  logout,
  forgotPassword,
  resetPassword
};
