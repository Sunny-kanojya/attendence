const jwt = require('jsonwebtoken');
const Parent = require('../models/Parent');

/**
 * Middleware to protect parent routes using JWT.
 * Expects a token with payload { id, role: 'parent' }.
 */
const protectParent = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'parent') {
      return res.status(401).json({ message: 'Invalid token role.' });
    }

    const parent = await Parent.findById(decoded.id).select('-password');
    if (!parent) {
      return res.status(401).json({ message: 'Parent not found.' });
    }

    req.parent = parent;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized. Invalid or expired token.' });
  }
};

module.exports = { protectParent };

