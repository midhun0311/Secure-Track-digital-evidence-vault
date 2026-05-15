const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logsController');
const { verifyToken, requireClearance } = require('../middleware/auth');

// Require level 3 clearance to view audit logs
router.get('/', verifyToken, requireClearance(3), logsController.getLogs);

module.exports = router;
