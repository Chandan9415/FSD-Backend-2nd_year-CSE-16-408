const mongoose = require('mongoose');

module.exports = mongoose.model('Department', new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: '' },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
}, { timestamps: true }));
