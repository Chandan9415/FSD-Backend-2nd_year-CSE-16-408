const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month: { type: String, required: true, match: /^\d{4}-\d{2}$/ }, // YYYY-MM
  basic: { type: Number, required: true },
  allowances: { type: Number, default: 0, min: 0 },
  deductions: { type: Number, default: 0, min: 0 },
  netPay: { type: Number, required: true },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

schema.index({ employee: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', schema);
