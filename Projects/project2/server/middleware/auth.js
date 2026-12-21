const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');

// 1) Verify JWT and load the user + their employee profile
exports.protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const { id } = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || !user.isActive) return res.status(401).json({ message: 'Account not found or inactive' });
    req.user = user;
    req.emp = await Employee.findOne({ user: user._id });
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// 2) Role-based access control: authorize('Admin', 'Manager')
exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'You do not have permission to do this' });
