const { Pool } = require('pg');

const config = require('../config/env');

const pool = new Pool({
  connectionString: config.databaseUrl,
});

pool.on('connect', () => {
  console.log('[ridecompare] PostgreSQL connection established');
});

pool.on('error', (err) => {
  console.error('[ridecompare] Unexpected PostgreSQL idle client error', err.message);
});

module.exports = pool;
