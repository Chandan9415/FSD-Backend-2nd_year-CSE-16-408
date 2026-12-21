const router = require('express').Router();
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const { protect, authorize } = require('../middleware/auth');
const { scopeIds, scopeFilter, dateStr, monthStr } = require('../utils/helpers');

router.use(protect);

router.get('/', authorize('Admin', 'Manager'), async (req, res) => {
  const ids = await scopeIds(req);
  const empFilter = scopeFilter(ids, '_id');
  const attFilter = scopeFilter(ids);

  const [totalEmployees, activeEmployees, presentToday, pendingLeaves, departmentCounts] = await Promise.all([
    Employee.countDocuments(empFilter),
    Employee.countDocuments({ ...empFilter, status: 'Active' }),
    Attendance.countDocuments({ ...attFilter, date: dateStr() }),
    Leave.countDocuments({ ...attFilter, status: 'Pending' }),
    Employee.aggregate([
      { $match: empFilter },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dep' } },
      { $project: { _id: 0, name: { $ifNull: [{ $arrayElemAt: ['$dep.name', 0] }, 'Unassigned'] }, count: 1 } },
    ]),
  ]);

  // Attendance for the last 7 days (for the chart)
  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const date = dateStr(d);
    last7.push({ date: date.slice(5), present: await Attendance.countDocuments({ ...attFilter, date }) });
  }

  // Payroll summary (Admin only)
  let payroll = null;
  if (req.user.role === 'Admin') {
    const [r] = await Payroll.aggregate([
      { $match: { month: monthStr() } },
      { $group: { _id: null, total: { $sum: '$netPay' }, slips: { $sum: 1 } } },
    ]);
    payroll = { month: monthStr(), total: r?.total || 0, slips: r?.slips || 0 };
  }

  res.json({
    totalEmployees, activeEmployees, presentToday,
    absentToday: Math.max(activeEmployees - presentToday, 0),
    pendingLeaves, departmentCounts, last7, payroll,
  });
});

module.exports = router;
