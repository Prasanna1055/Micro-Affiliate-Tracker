const express = require('express');
const { register, login, getMe, getUsers, updateUser } = require('../controllers/auth.controller');
const { authenticateToken, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Authenticated user profile
router.get('/me', authenticateToken, getMe);

// Admin-only user management routes
router.get('/users', authenticateToken, requireRole('ADMIN'), getUsers);
router.patch('/users/:id', authenticateToken, requireRole('ADMIN'), updateUser);

module.exports = router;
