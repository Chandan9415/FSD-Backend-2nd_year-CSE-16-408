const router = require('express').Router();
const { body } = require('express-validator');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { notify } = require('../utils/helpers');

router.use(protect);

// Admin: all records | everyone else: only their own salary slips
router.get('/', async (req, res) => {
  const filter = req.user.role === 'Admin' ? {} : { employee: req.emp._id };
  if (req.query.month) filter.month = req.query.month;
  res.json(await Payroll.find(filter).populate('employee', 'name employeeId designation').sort('-month'));
});

// Generate a monthly salary slip (Admin)
router.post('/generate', authorize('Admin'), [
  body('employee').notEmpty().withMessage('Choose an employee'),
  body('month').matches(/^\d{4}-\d{2}$/).withMessage('Month must be YYYY-MM'),
  body('allowances').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Allowances must be 0 or more'),
  body('deductions').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Deductions must be 0 or more'),
], validate, async (req, res) => {
  const emp = await Employee.findById(req.body.employee);
  if (!emp) return res.status(404).json({ message: 'Employee not found' });
  if (await Payroll.exists({ employee: emp._id, month: req.body.month }))
    return res.status(400).json({ message: 'Salary slip for this month already exists' });
  const basic = emp.salary;
  const allowances = Number(req.body.allowances || 0);
  const deductions = Number(req.body.deductions || 0);
  const slip = await Payroll.create({
    employee: emp._id, month: req.body.month, basic, allowances, deductions,
    netPay: basic + allowances - deductions, generatedBy: req.user._id,
  });
  await notify(emp.user, `Your salary slip for ${req.body.month} is ready`);
  res.status(201).json(slip);
});

module.exports = router;
