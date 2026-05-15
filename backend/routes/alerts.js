const express = require('express');
const router = express.Router();
const alertsController = require('../controllers/alertsController');
const { verifyToken, requireClearance } = require('../middleware/auth');

router.get('/', verifyToken, requireClearance(3), alertsController.getAlerts);
router.patch('/:id/resolve', verifyToken, requireClearance(4), alertsController.resolveAlert);

module.exports = router;
