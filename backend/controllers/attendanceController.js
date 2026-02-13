const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const mongoose = require('mongoose');

/**
 * GET /api/attendance/:month
 * Get attendance for a month (all students with their daily status)
 */
exports.getAttendanceByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM.' });
    }
    const records = await Attendance.find({ month })
      .populate('studentId', 'rollNo name className')
      .sort({ 'studentId.rollNo': 1 })
      .lean();
    res.json({ attendance: records });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/attendance
 * Save monthly attendance (bulk). Body: { month, totalWorkingDays, records: [{ studentId, attendance: [{ day, status }] }] }
 */
exports.saveAttendance = async (req, res, next) => {
  try {
    const { month, totalWorkingDays, records } = req.body;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Valid month (YYYY-MM) is required.' });
    }
    const workingDays = typeof totalWorkingDays === 'number' ? totalWorkingDays : 0;
    const updates = (Array.isArray(records) ? records : []).map(async (r) => {
      if (!r.studentId || !Array.isArray(r.attendance)) return null;
      const totalPresent = r.attendance.filter((a) => a.status === 'present').length;
      return Attendance.findOneAndUpdate(
        { studentId: r.studentId, month },
        {
          attendance: r.attendance,
          totalWorkingDays: workingDays,
          totalPresent,
        },
        { upsert: true, new: true }
      );
    });
    const results = (await Promise.all(updates)).filter(Boolean);
    res.json({ message: 'Attendance saved.', count: results.length, attendance: results });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/summary/:studentId/:month
 * Get attendance summary for one student in a month
 */
exports.getStudentSummary = async (req, res, next) => {
  try {
    const { studentId, month } = req.params;
    if (!mongoose.Types.ObjectId.isValid(studentId) || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid student ID or month.' });
    }
    const record = await Attendance.findOne({ studentId, month })
      .populate('studentId', 'rollNo name className')
      .lean();
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found.' });
    }
    const totalAbsent = (record.totalWorkingDays || 0) - (record.totalPresent || 0);
    const percentage = record.totalWorkingDays
      ? Math.round(((record.totalPresent || 0) / record.totalWorkingDays) * 100)
      : 0;
    res.json({
      ...record,
      totalAbsent,
      percentage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/overall/:month
 * Get overall attendance stats for the month
 */
exports.getOverallStats = async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ message: 'Invalid month format. Use YYYY-MM.' });
    }
    const records = await Attendance.find({ month }).lean();
    const totalWorkingDays = records[0]?.totalWorkingDays ?? 0;
    let totalPresent = 0;
    let totalAbsent = 0;
    const perStudent = records.map((r) => {
      const present = r.totalPresent || 0;
      const absent = totalWorkingDays - present;
      totalPresent += present;
      totalAbsent += absent;
      return {
        studentId: r.studentId,
        totalPresent: present,
        totalAbsent: absent,
        percentage: totalWorkingDays ? Math.round((present / totalWorkingDays) * 100) : 0,
      };
    });
    res.json({
      month,
      totalWorkingDays,
      totalPresent,
      totalAbsent,
      studentCount: records.length,
      averagePercentage: records.length
        ? Math.round(
            perStudent.reduce((acc, s) => acc + s.percentage, 0) / records.length
          )
        : 0,
      perStudent,
    });
  } catch (error) {
    next(error);
  }
};
