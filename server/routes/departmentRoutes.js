const express = require('express');
const departmentController = require('../controllers/departmentController');
const auth = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', auth, departmentController.getAllDepartments);
router.get('/:id', auth, departmentController.getDepartmentById);
router.post('/', auth, isAdmin, departmentController.createDepartment);
router.put('/:id', auth, isAdmin, departmentController.updateDepartment);
router.delete('/:id', auth, isAdmin, departmentController.deleteDepartment);

module.exports = router;
