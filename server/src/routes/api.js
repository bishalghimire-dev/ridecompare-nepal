const express = require('express');
const { compareFares, getHistory } = require('../controllers/comparisonController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// Fare comparison endpoint (public or authenticated)
router.post('/compare', authenticateUser, compareFares);

// Comparison history endpoint (requires authentication)
router.get('/history', authenticateUser, getHistory);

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
