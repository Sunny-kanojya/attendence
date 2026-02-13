const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');

/**
 * GET /api/students
 * Get all students with optional search and pagination
 */
exports.getStudents = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { rollNo: regex },
        { className: regex },
      ];
    }
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const [students, total] = await Promise.all([
      Student.find(query).sort({ rollNo: 1 }).skip(skip).limit(limitNum).lean(),
      Student.countDocuments(query),
    ]);
    res.json({
      students,
      pagination: {
        page: Math.max(1, parseInt(page, 10)),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/students
 * Add new student
 */
exports.addStudent = async (req, res, next) => {
  try {
    const { rollNo, name, className, parentContact } = req.body;
    if (!rollNo || !name) {
      return res.status(400).json({ message: 'Roll number and name are required.' });
    }
    const existing = await Student.findOne({ rollNo: String(rollNo).trim() });
    if (existing) {
      return res.status(400).json({ message: 'A student with this roll number already exists.' });
    }
    const student = await Student.create({
      rollNo: String(rollNo).trim(),
      name: String(name).trim(),
      className: className ? String(className).trim() : undefined,
      parentContact: parentContact ? String(parentContact).trim() : undefined,
    });
    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/students/:id
 * Update student
 */
exports.updateStudent = async (req, res, next) => {
  try {
    const { rollNo, name, className, parentContact } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    if (rollNo !== undefined) {
      const duplicate = await Student.findOne({ rollNo: String(rollNo).trim(), _id: { $ne: req.params.id } });
      if (duplicate) {
        return res.status(400).json({ message: 'Another student with this roll number already exists.' });
      }
      student.rollNo = String(rollNo).trim();
    }
    if (name !== undefined) student.name = String(name).trim();
    if (className !== undefined) student.className = String(className).trim();
    if (parentContact !== undefined) student.parentContact = String(parentContact).trim();
    await student.save();
    res.json(student);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/students/:id
 * Delete student and cascade delete attendance and fee records
 */
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    await Promise.all([
      Attendance.deleteMany({ studentId: student._id }),
      Fee.deleteMany({ studentId: student._id }),
      Student.findByIdAndDelete(student._id),
    ]);
    res.json({ message: 'Student and related records deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
