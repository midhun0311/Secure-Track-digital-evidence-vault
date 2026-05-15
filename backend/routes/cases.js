const express = require('express');
const router = express.Router();
const casesController = require('../controllers/casesController');
const { verifyToken, requireClearance } = require('../middleware/auth');

/**
 * @swagger
 * /cases:
 *   get:
 *     summary: Get all cases
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', verifyToken, casesController.getCases);

/**
 * @swagger
 * /cases/{id}:
 *   get:
 *     summary: Get case by ID
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', verifyToken, casesController.getCaseById);

/**
 * @swagger
 * /cases:
 *   post:
 *     summary: Create a new case
 *     tags: [Cases]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', verifyToken, requireClearance(2), casesController.createCase);

module.exports = router;
