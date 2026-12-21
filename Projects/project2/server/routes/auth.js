const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const Employee = require('../models/Employee');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { nextEmployeeId } = require('../utils/helpers');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const payload = async (u) => ({
  token: sign(u),
  user: { id: u._id, name: u.name, email: u.email, role: u.role },
  employee: await Employee.findOne({ user: u._id }).populate('department', 'name'),
});

// Public registration always creates an Employee-role account.
// Admins create Managers/other roles from the Employees page.
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], validate, async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, password, role: 'Employee' });
  try {
    await Employee.create({ employeeId: await nextEmployeeId(), user: user._id, name, email });
  } catch (e) { await user.deleteOne(); throw e; }
  res.status(201).json(await payload(user));
});

router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
], validate, async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  if (!user.isActive) return res.status(403).json({ message: 'Your account is inactive. Contact HR.' });
  res.json(await payload(user));
});

router.get('/me', protect, async (req, res) => res.json(await payload(req.user)));

module.exports = router;
