const express = require('express');
const router = express.Router();
const { login, verifyToken, logout } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// POST /auth/login - Login endpoint
router.post('/login', login);

// GET /auth/verify - Verify token endpoint
router.get('/verify', verifyToken);

// POST /auth/logout - Logout endpoint (mainly client-side)
router.post('/logout', authenticateToken, logout);

module.exports = router;