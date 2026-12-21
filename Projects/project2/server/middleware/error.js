module.exports = (err, req, res, next) => {
  console.error(err.message);
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(400).json({ message: `${Object.keys(err.keyValue)[0]} already exists` });
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
};
