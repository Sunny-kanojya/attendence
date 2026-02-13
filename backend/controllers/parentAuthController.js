const jwt = require('jsonwebtoken');
const Parent = require('../models/Parent');

const generateToken = (id) =>
  jwt.sign({ id, role: 'parent' }, process.env.JWT_SECRET, { expiresIn: '7d' });

/**
 * POST /api/parent/auth/login
 * Parent login with email/password
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }
    const parent = await Parent.findOne({ email: email.toLowerCase().trim() });
    if (!parent || !(await parent.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = generateToken(parent._id);
    res.json({
      token,
      parent: {
        id: parent._id,
        email: parent.email,
        name: parent.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/parent/auth/verify
 * Verify parent token and return parent info with children
 */
exports.verify = async (req, res, next) => {
  try {
    const Parent = require('../models/Parent');
    const Student = require('../models/Student');
    
    // Get parent with populated children
    const parent = await Parent.findById(req.parent._id)
      .select('-password')
      .populate({
        path: 'children',
        select: 'name rollNo className'
      })
      .lean();
    
    if (!parent) {
      return res.status(401).json({ message: 'Parent not found.' });
    }

    res.json({
      parent: {
        id: parent._id,
        email: parent.email,
        name: parent.name,
        children: parent.children || []
      },
    });
  } catch (error) {
    next(error);
  }
};

