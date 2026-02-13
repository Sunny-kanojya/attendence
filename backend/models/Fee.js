const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['paid', 'unpaid', 'pending', 'partial'],
    default: 'pending',
  },
  amount: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  dueDate: Date,
  paymentDate: Date,
}, { timestamps: true });

feeSchema.index({ studentId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Fee', feeSchema);
