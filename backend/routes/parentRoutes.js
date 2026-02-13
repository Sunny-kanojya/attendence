const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const { protect } = require('../middleware/auth');

// All parent management routes are admin-protected
router.use(protect);

router.get('/student/:studentId', parentController.getParentForStudent);
router.post('/student/:studentId', parentController.createOrUpdateParentForStudent);

module.exports = router;

