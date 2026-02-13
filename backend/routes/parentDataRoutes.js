const express = require('express');
const router = express.Router();
const { protectParent } = require('../middleware/parentAuth');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const mongoose = require('mongoose');

// All routes in this file require a parent token
router.use(protectParent);

router.get('/children', async (req, res, next) => {
  try {
    const parent = await req.parent.populate({
      path: 'children',
      select: 'name rollNo className',
    });
    res.json({ children: parent.children || [] });
  } catch (err) {
    next(err);
  }
});

router.get('/attendance/summary/:studentId/:month', async (req, res, next) => {
  try {
    const { studentId, month } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId) || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid student ID or month.' });
    }

    const allowed = (req.parent.children || []).some((c) => c.toString() === studentId);
    if (!allowed) {
      return res.status(403).json({ message: 'Not allowed for this student.' });
    }

    const record = await Attendance.findOne({ studentId, month }).lean();
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found.' });
    }

    const totalAbsent = (record.totalWorkingDays || 0) - (record.totalPresent || 0);
    const percentage = record.totalWorkingDays
      ? Math.round(((record.totalPresent || 0) / record.totalWorkingDays) * 100)
      : 0;

    res.json({
      month,
      studentId,
      totalWorkingDays: record.totalWorkingDays || 0,
      totalPresent: record.totalPresent || 0,
      totalAbsent,
      percentage,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/fees/summary/:studentId/:month', async (req, res, next) => {
  try {
    const { studentId, month } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId) || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid student ID or month.' });
    }

    const allowed = (req.parent.children || []).some((c) => c.toString() === studentId);
    if (!allowed) {
      return res.status(403).json({ message: 'Not allowed for this student.' });
    }

    const record = await Fee.findOne({ studentId, month }).lean();
    if (!record) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const pendingAmount = Math.max(0, (record.amount || 0) - (record.paidAmount || 0));

    res.json({
      month,
      studentId,
      status: record.status,
      amount: record.amount,
      paidAmount: record.paidAmount,
      pendingAmount,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
