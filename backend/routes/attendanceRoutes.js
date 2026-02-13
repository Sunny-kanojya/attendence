const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/overall/:month', attendanceController.getOverallStats);
router.get('/summary/:studentId/:month', attendanceController.getStudentSummary);
router.get('/:month', attendanceController.getAttendanceByMonth);
router.post('/', attendanceController.saveAttendance);

module.exports = router;
