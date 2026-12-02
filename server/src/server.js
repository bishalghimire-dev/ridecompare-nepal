const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const apiRoutes = require('./routes/api');

const app = express();

// Security and middleware
app.use(helmet({
  contentSecurityPolicy: false, // allow map tiles / fonts in frontend
}));
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'RideCompare API',
    description: 'Multi-platform ride-hailing fare comparison for Kathmandu Valley',
    version: '2.0.0',
    documentation: '/api/health',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found on RideCompare API`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[ridecompare-server] Unhandled error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: config.nodeEnv === 'development' ? err.message : 'An unexpected error occurred',
  });
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`[ridecompare] Server running on port ${PORT} in ${config.nodeEnv} mode`);
  console.log(`[ridecompare] CORS allowed origin: ${config.corsOrigin}`);
});

module.exports = app;
