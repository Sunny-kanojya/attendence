const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/summary/:month', feeController.getFeeSummary);
router.get('/:month', feeController.getFeesByMonth);
router.post('/', feeController.saveFees);
router.put('/:id', feeController.updateFee);

module.exports = router;
