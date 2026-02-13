const express = require('express');
const router = express.Router();
const parentAuthController = require('../controllers/parentAuthController');
const { protectParent } = require('../middleware/parentAuth');

router.post('/login', parentAuthController.login);
router.get('/verify', protectParent, parentAuthController.verify);

module.exports = router;

