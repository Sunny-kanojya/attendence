const Fee = require('../models/Fee');
const Student = require('../models/Student');
const mongoose = require('mongoose');

/**
 * GET /api/fees/:month
 * Get fee records for a month
 */
exports.getFeesByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM.' });
    }
    const records = await Fee.find({ month })
      .populate('studentId', 'rollNo name className')
      .sort({ 'studentId.rollNo': 1 })
      .lean();
    res.json({ fees: records });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/fees
 * Add or update fee records. Body: { month, fees: [{ studentId, status?, amount?, paidAmount? }] }
 */
exports.saveFees = async (req, res, next) => {
  try {
    const { month, fees } = req.body;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Valid month (YYYY-MM) is required.' });
    }
    const updates = (Array.isArray(fees) ? fees : []).map(async (f) => {
      if (!f.studentId) return null;
      const update = {
        month,
        status: ['paid', 'unpaid', 'pending', 'partial'].includes(f.status) ? f.status : 'pending',
        amount: typeof f.amount === 'number' ? f.amount : 0,
        paidAmount: typeof f.paidAmount === 'number' ? f.paidAmount : 0,
      };
      if (f.dueDate) update.dueDate = new Date(f.dueDate);
      if (f.paymentDate) update.paymentDate = new Date(f.paymentDate);
      return Fee.findOneAndUpdate(
        { studentId: f.studentId, month },
        update,
        { upsert: true, new: true }
      );
    });
    const results = (await Promise.all(updates)).filter(Boolean);
    res.json({ message: 'Fees saved.', count: results.length, fees: results });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/fees/:id
 * Update a single fee record
 */
exports.updateFee = async (req, res, next) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }
    const { status, amount, paidAmount, paymentDate } = req.body;
    if (status !== undefined && ['paid', 'unpaid', 'pending', 'partial'].includes(status)) {
      fee.status = status;
    }
    if (typeof amount === 'number') fee.amount = amount;
    if (typeof paidAmount === 'number') fee.paidAmount = paidAmount;
    if (paymentDate !== undefined) fee.paymentDate = paymentDate ? new Date(paymentDate) : null;
    await fee.save();
    const populated = await Fee.findById(fee._id).populate('studentId', 'rollNo name className');
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/fees/summary/:month
 * Get fee collection summary for the month
 */
exports.getFeeSummary = async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM.' });
    }
    const records = await Fee.find({ month }).lean();
    let totalAmount = 0;
    let totalPaid = 0;
    let paidCount = 0;
    let unpaidCount = 0;
    let pendingCount = 0;
    let partialCount = 0;
    records.forEach((r) => {
      totalAmount += r.amount || 0;
      totalPaid += r.paidAmount || 0;
      if (r.status === 'paid') paidCount++;
      else if (r.status === 'unpaid') unpaidCount++;
      else if (r.status === 'partial') partialCount++;
      else pendingCount++;
    });
    const pendingAmount = totalAmount - totalPaid;
    const collectionPercentage = totalAmount > 0 ? Math.round((totalPaid / totalAmount) * 100) : 0;
    res.json({
      month,
      totalAmount,
      totalPaid,
      pendingAmount,
      collectionPercentage,
      counts: { paid: paidCount, unpaid: unpaidCount, pending: pendingCount, partial: partialCount },
      totalRecords: records.length,
    });
  } catch (error) {
    next(error);
  }
};
