const router = require('express').Router();
const { body } = require('express-validator');
const Leave = require('../models/Leave');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { scopeIds, scopeFilter, notify } = require('../utils/helpers');

router.use(protect);

const ALLOWED = { Casual: 12, Sick: 12, Earned: 15 }; // days per year

const getBalance = async (empId) => {
  const y = new Date().getFullYear();
  const used = await Leave.aggregate([
    { $match: { employee: empId, status: 'Approved', fromDate: { $gte: new Date(y, 0, 1), $lt: new Date(y + 1, 0, 1) } } },
    { $group: { _id: '$leaveType', days: { $sum: '$days' } } },
  ]);
  const out = {};
  Object.entries(ALLOWED).forEach(([type, total]) => {
    const u = used.find((x) => x._id === type)?.days || 0;
    out[type] = { total, used: u, remaining: total - u };
  });
  return out;
};

router.get('/balance', async (req, res) => res.json(await getBalance(req.emp._id)));

router.get('/', async (req, res) => {
  const filter = scopeFilter(await scopeIds(req));
  if (req.query.status) filter.status = req.query.status;
  res.json(await Leave.find(filter).populate('employee', 'name employeeId').sort('-createdAt'));
});

router.post('/', [
  body('leaveType').isIn(['Casual', 'Sick', 'Earned']).withMessage('Choose a leave type'),
  body('fromDate').isISO8601().withMessage('Valid start date required'),
  body('toDate').isISO8601().withMessage('Valid end date required'),
  body('reason').trim().notEmpty().withMessage('Reason is required'),
], validate, async (req, res) => {
  const { leaveType, fromDate, toDate, reason } = req.body;
  const days = Math.round((new Date(toDate) - new Date(fromDate)) / 864e5) + 1;
  if (days < 1) return res.status(400).json({ message: 'End date must be on or after start date' });
  const bal = await getBalance(req.emp._id);
  if (days > bal[leaveType].remaining)
    return res.status(400).json({ message: `Only ${bal[leaveType].remaining} ${leaveType} leave day(s) left` });

  const leave = await Leave.create({ employee: req.emp._id, leaveType, fromDate, toDate, days, reason });

  // Tell the department manager (or all admins if none)
  const dep = req.emp.department && await Department.findById(req.emp.department).populate('manager');
  const targets = dep?.manager ? [dep.manager.user] : (await User.find({ role: 'Admin' })).map((u) => u._id);
  await Promise.all(targets.map((t) => notify(t, `${req.emp.name} applied for ${days} day(s) of ${leaveType} leave`)));
  res.status(201).json(leave);
});

// Approve / reject (Admin, or Manager for own team)
router.put('/:id/status', authorize('Admin', 'Manager'), [
  body('status').isIn(['Approved', 'Rejected']).withMessage('Status must be Approved or Rejected'),
], validate, async (req, res) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: 'Leave request not found' });
  const ids = await scopeIds(req);
  if (ids !== null && !ids.map(String).includes(String(leave.employee)))
    return res.status(403).json({ message: 'This employee is not in your team' });
  if (req.user.role === 'Manager' && String(leave.employee) === String(req.emp._id))
    return res.status(403).json({ message: 'You cannot approve your own leave' });
  if (leave.status !== 'Pending') return res.status(400).json({ message: 'This request was already reviewed' });

  leave.status = req.body.status;
  leave.remarks = req.body.remarks || '';
  leave.reviewedBy = req.user._id;
  await leave.save();

  const emp = await Employee.findById(leave.employee);
  if (emp) await notify(emp.user, `Your ${leave.leaveType} leave request was ${leave.status.toLowerCase()}`);
  res.json(leave);
});

module.exports = router;
