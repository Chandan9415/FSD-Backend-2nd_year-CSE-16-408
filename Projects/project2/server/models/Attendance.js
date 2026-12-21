const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  checkIn: { type: Date },
  checkOut: { type: Date },
  hours: { type: Number, default: 0 },
  status: { type: String, enum: ['Present', 'Half Day'], default: 'Present' },
}, { timestamps: true });

schema.index({ employee: 1, date: 1 }, { unique: true }); // one record per day

module.exports = mongoose.model('Attendance', schema);
