const router = require('express').Router();
const { body } = require('express-validator');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

const rules = [body('name').trim().notEmpty().withMessage('Department name is required')];

// Promote the chosen manager's account to the Manager role
const promote = async (managerId) => {
  if (!managerId) return;
  const emp = await Employee.findById(managerId);
  if (emp) await User.updateOne({ _id: emp.user, role: 'Employee' }, { role: 'Manager' });
};

router.get('/', async (req, res) => {
  const deps = await Department.find().populate('manager', 'name employeeId').sort('name').lean();
  const counts = await Employee.aggregate([{ $group: { _id: '$department', n: { $sum: 1 } } }]);
  deps.forEach((d) => { d.employeeCount = counts.find((c) => String(c._id) === String(d._id))?.n || 0; });
  res.json(deps);
});

// Employees department-wise
router.get('/:id/employees', authorize('Admin', 'Manager'), async (req, res) => {
  res.json(await Employee.find({ department: req.params.id }).sort('employeeId'));
});

router.post('/', authorize('Admin'), rules, validate, async (req, res) => {
  const { name, description, manager } = req.body;
  const dep = await Department.create({ name, description, manager: manager || undefined });
  await promote(manager);
  res.status(201).json(dep);
});

router.put('/:id', authorize('Admin'), rules, validate, async (req, res) => {
  const dep = await Department.findById(req.params.id);
  if (!dep) return res.status(404).json({ message: 'Department not found' });
  dep.name = req.body.name;
  dep.description = req.body.description ?? dep.description;
  dep.manager = req.body.manager || undefined;
  await dep.save();
  await promote(req.body.manager);
  res.json(dep);
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
  if (await Employee.exists({ department: req.params.id }))
    return res.status(400).json({ message: 'Move or remove the employees in this department first' });
  await Department.findByIdAndDelete(req.params.id);
  res.json({ message: 'Department deleted' });
});

module.exports = router;
