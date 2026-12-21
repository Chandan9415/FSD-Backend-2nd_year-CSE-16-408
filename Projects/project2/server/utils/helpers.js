const Department = require('../models/Department');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');

// Which employee IDs can the logged-in user see?
//  Admin -> null (everyone) | Manager -> self + team | Employee -> self only
exports.scopeIds = async (req) => {
  if (req.user.role === 'Admin') return null;
  const ids = [req.emp._id];
  if (req.user.role === 'Manager') {
    const deps = await Department.find({ manager: req.emp._id }).select('_id');
    const team = await Employee.find({ department: { $in: deps.map((d) => d._id) } }).select('_id');
    team.forEach((t) => ids.push(t._id));
  }
  return ids;
};

exports.scopeFilter = (ids, field = 'employee') => (ids === null ? {} : { [field]: { $in: ids } });

exports.nextEmployeeId = async () => {
  const last = await Employee.findOne().sort({ createdAt: -1 });
  const n = last ? parseInt(last.employeeId.replace('EMP', ''), 10) + 1 : 101;
  return 'EMP' + n;
};

const pad = (n) => String(n).padStart(2, '0');
exports.dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
exports.monthStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

exports.notify = (recipient, message) => Notification.create({ recipient, message });
