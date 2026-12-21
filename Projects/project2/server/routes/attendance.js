const router = require('express').Router();
const Attendance = require('../models/Attendance');
const { protect, authorize } = require('../middleware/auth');
const { scopeIds, scopeFilter, dateStr, monthStr } = require('../utils/helpers');

router.use(protect);

const needProfile = (req, res, next) =>
  req.emp ? next() : res.status(400).json({ message: 'No employee profile linked to this account' });

router.get('/today', needProfile, async (req, res) => {
  res.json(await Attendance.findOne({ employee: req.emp._id, date: dateStr() }));
});

router.post('/checkin', needProfile, async (req, res) => {
  const date = dateStr();
  if (await Attendance.exists({ employee: req.emp._id, date }))
    return res.status(400).json({ message: 'You have already checked in today' });
  res.status(201).json(await Attendance.create({ employee: req.emp._id, date, checkIn: new Date() }));
});

router.post('/checkout', needProfile, async (req, res) => {
  const rec = await Attendance.findOne({ employee: req.emp._id, date: dateStr() });
  if (!rec) return res.status(400).json({ message: 'Check in first' });
  if (rec.checkOut) return res.status(400).json({ message: 'You have already checked out today' });
  rec.checkOut = new Date();
  rec.hours = Number(((rec.checkOut - rec.checkIn) / 36e5).toFixed(2));
  rec.status = rec.hours >= 4 ? 'Present' : 'Half Day';
  await rec.save();
  res.json(rec);
});

// History (own for Employee, team for Manager, all for Admin)
router.get('/', async (req, res) => {
  const month = req.query.month || monthStr();
  if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
  const ids = await scopeIds(req);
  const filter = { ...scopeFilter(ids), date: new RegExp('^' + month) };
  if (req.query.employee) {
    if (ids && !ids.map(String).includes(req.query.employee)) return res.status(403).json({ message: 'Not allowed' });
    filter.employee = req.query.employee;
  }
  res.json(await Attendance.find(filter).populate('employee', 'name employeeId').sort('-date'));
});

// Monthly report (Admin/Manager)
router.get('/report', authorize('Admin', 'Manager'), async (req, res) => {
  const month = req.query.month || monthStr();
  if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ message: 'month must be YYYY-MM' });
  const ids = await scopeIds(req);
  const match = { date: new RegExp('^' + month) };
  if (ids) match.employee = { $in: ids };
  const rows = await Attendance.aggregate([
    { $match: match },
    { $group: { _id: '$employee', daysPresent: { $sum: 1 }, totalHours: { $sum: '$hours' } } },
  ]);
  await require('../models/Employee').populate(rows, { path: '_id', select: 'name employeeId' });
  res.json(rows.map((r) => ({ employee: r._id, daysPresent: r.daysPresent, totalHours: +r.totalHours.toFixed(2) })));
});

module.exports = router;
