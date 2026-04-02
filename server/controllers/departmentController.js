const Department = require('../models/departmentModel');
const AuditLog = require('../models/auditLogModel');

const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.getAll();
    res.status(200).json({ success: true, data: { departments } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    res.status(200).json({ success: true, data: { department } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, type, description, location, head_doctor_id, is_active } = req.body;

    const department = await Department.create({
      name, type, description, location, head_doctor_id, is_active
    });

    try {
      await AuditLog.logActivity(req.user._id, 'CREATE', 'departments', department._id, null, { name, type }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const currentDept = await Department.findById(req.params.id);
    if (!currentDept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const department = await Department.findById(req.params.id);

    try {
      await AuditLog.logActivity(req.user._id, 'UPDATE', 'departments', req.params.id, currentDept.toObject(), req.body, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: { department }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    try {
      await AuditLog.logActivity(req.user._id, 'DELETE', 'departments', req.params.id, department.toObject(), null, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
