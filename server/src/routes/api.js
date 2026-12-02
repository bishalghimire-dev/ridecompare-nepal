const express = require('express');
const { compareFares, getHistory } = require('../controllers/comparisonController');
const { verifyFirebaseToken, getCurrentUser } = require('../controllers/authController');
const { updateProfile, getProfile } = require('../controllers/userController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// Fare comparison endpoint (public or authenticated)
router.post('/compare', authenticateUser, compareFares);

// Comparison history endpoint (requires authentication)
router.get('/history', authenticateUser, getHistory);

// Auth endpoints (Phase 5: Firebase Auth)
router.post('/auth/verify', verifyFirebaseToken);
router.get('/auth/me', authenticateUser, getCurrentUser);

// User profile endpoints (requires authentication)
router.get('/users/me', authenticateUser, getProfile);
router.patch('/users/me', authenticateUser, updateProfile);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'RideCompare API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
