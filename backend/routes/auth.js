const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new investigator
 *     tags: [Auth]
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login an investigator
 *     tags: [Auth]
 */
router.post('/login', authController.login);

module.exports = router;
