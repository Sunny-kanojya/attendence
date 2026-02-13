const mongoose = require('mongoose');

const attendanceEntrySchema = new mongoose.Schema({
  day: { type: Number, required: true, min: 1, max: 31 },
  status: { type: String, enum: ['present', 'absent'], required: true },
}, { _id: false });

const attendanceSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  month: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}$/, // YYYY-MM
  },
  attendance: [attendanceEntrySchema],
  totalWorkingDays: { type: Number, default: 0 },
  totalPresent: { type: Number, default: 0 },
}, { timestamps: true });

// Compound index for efficient lookups
attendanceSchema.index({ studentId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
