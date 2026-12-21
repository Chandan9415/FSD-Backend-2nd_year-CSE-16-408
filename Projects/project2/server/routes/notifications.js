const router = require('express').Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) =>
  res.json(await Notification.find({ recipient: req.user._id }).sort('-createdAt').limit(50)));

router.put('/read-all', async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
  res.json({ message: 'All marked as read' });
});

module.exports = router;
