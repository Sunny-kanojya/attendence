const Parent = require('../models/Parent');
const Student = require('../models/Student');

/**
 * GET /api/parents/student/:studentId
 * Get parent mapped to a given student (if any).
 */
exports.getParentForStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const parent = await Parent.findOne({ children: studentId }).select('-password').lean();
    if (!parent) {
      return res.json({ parent: null });
    }
    res.json({ parent });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/parents/student/:studentId
 * Create or update a parent account and map to the given student.
 * Body: { email, name, password? }
 * - If a parent already exists for this student, update name/email and optionally password.
 * - Otherwise create a new parent for the given email.
 */
exports.createOrUpdateParentForStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { email, name, password } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    // Prefer existing parent mapped to this student
    let parent = await Parent.findOne({ children: studentId });

    // Otherwise look up by email
    if (!parent) {
      parent = await Parent.findOne({ email: email.toLowerCase().trim() });
    }

    if (!parent) {
      // Create new parent
      parent = new Parent({
        email: email.toLowerCase().trim(),
        name: name.trim(),
        password: password || Math.random().toString(36).slice(2, 10), // temporary password if not provided
        children: [studentId],
      });
    } else {
      // Update fields
      parent.email = email.toLowerCase().trim();
      parent.name = name.trim();
      if (password && password.trim()) {
        parent.password = password.trim(); // will be hashed by pre-save hook
      }
      // Ensure this student is mapped
      if (!parent.children.some((c) => c.toString() === studentId)) {
        parent.children.push(studentId);
      }
    }

    await parent.save();

    const safeParent = await Parent.findById(parent._id).select('-password').lean();
    res.status(201).json({ parent: safeParent });
  } catch (error) {
    next(error);
  }
};

