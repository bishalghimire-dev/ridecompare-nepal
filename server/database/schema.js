const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

async function init() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  try {
    await pool.query(schema);
    console.log('[ridecompare] Database schema initialized');
  } catch (err) {
    console.error('[ridecompare] Error initializing schema:', err.message);
    throw err;
  }
}

module.exports = { init };
