const router = require('express').Router();
const { body } = require('express-validator');
const User = require('../models/User');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const Department = require('../models/Department');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { scopeIds, scopeFilter, nextEmployeeId } = require('../utils/helpers');

router.use(protect);

const rules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').optional({ checkFalsy: true }).matches(/^\d{10}$/).withMessage('Phone must be 10 digits'),
  body('salary').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('role').optional().isIn(['Admin', 'Manager', 'Employee']).withMessage('Invalid role'),
  body('password').optional({ checkFalsy: true }).isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

// List / search / filter  (Admin: all, Manager: own team)
router.get('/', authorize('Admin', 'Manager'), async (req, res) => {
  const { q, department, status } = req.query;
  const filter = scopeFilter(await scopeIds(req), '_id');
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { employeeId: rx }];
  }
  if (department) filter.department = department;
  if (status) filter.status = status;
  const list = await Employee.find(filter).populate('department', 'name').populate('user', 'role').sort('employeeId');
  res.json(list);
});

// View one profile (Admin any, Manager team, Employee self)
router.get('/:id', async (req, res) => {
  const ids = await scopeIds(req);
  if (ids !== null && !ids.map(String).includes(req.params.id))
    return res.status(403).json({ message: 'You cannot view this profile' });
  const emp = await Employee.findById(req.params.id).populate('department', 'name').populate('user', 'role');
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  res.json(emp);
});

// Create employee + login account (Admin)
router.post('/', authorize('Admin'), rules, validate, async (req, res) => {
  const { name, email, phone, department, designation, joiningDate, salary, role, password } = req.body;
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, password: password || 'Welcome@123', role: role || 'Employee' });
  try {
    const emp = await Employee.create({
      employeeId: await nextEmployeeId(), user: user._id, name, email, phone,
      department: department || undefined, designation, joiningDate: joiningDate || undefined, salary: salary || 0,
    });
    res.status(201).json(emp);
  } catch (e) { await user.deleteOne(); throw e; }
});

// Update (Admin)
router.put('/:id', authorize('Admin'), rules, validate, async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  ['name', 'email', 'phone', 'designation', 'joiningDate', 'salary', 'status'].forEach((k) => {
    if (req.body[k] !== undefined) emp[k] = req.body[k];
  });
  if (req.body.department !== undefined) emp.department = req.body.department || undefined;
  await emp.save();

  const user = await User.findById(emp.user);
  if (user) {
    user.name = emp.name; user.email = emp.email;
    user.isActive = emp.status === 'Active';
    if (req.body.role) user.role = req.body.role;
    if (req.body.password) user.password = req.body.password;
    await user.save();
  }
  res.json(emp);
});

// Delete (Admin) - also removes login + related records
router.delete('/:id', authorize('Admin'), async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  if (String(emp._id) === String(req.emp._id)) return res.status(400).json({ message: 'You cannot delete your own record' });
  await Promise.all([
    User.deleteOne({ _id: emp.user }),
    Attendance.deleteMany({ employee: emp._id }),
    Leave.deleteMany({ employee: emp._id }),
    Payroll.deleteMany({ employee: emp._id }),
    Department.updateMany({ manager: emp._id }, { $unset: { manager: 1 } }),
  ]);
  await emp.deleteOne();
  res.json({ message: 'Employee deleted' });
});

module.exports = router;
