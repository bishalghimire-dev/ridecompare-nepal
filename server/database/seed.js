const pool = require('../src/config/db');

async function run() {
  try {
    console.log('[ridecompare] Seeding database...');

    // Insert test user
    const userRes = await pool.query(
      `INSERT INTO users (firebase_uid, email, display_name, phone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (firebase_uid) DO UPDATE SET email = $2
       RETURNING id`,
      ['firebase-uid-test', 'test@ridecompare.com', 'Aayush Shrestha', '+977 9841234567']
    );
    const userId = userRes.rows[0].id;

    // Insert sample comparison history
    const compRes = await pool.query(
      `INSERT INTO comparison_history
       (user_id, pickup_lat, pickup_lng, pickup_address, destination_lat, destination_lng, destination_address, ride_type, estimated_distance_km, estimated_duration_min)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        userId,
        27.7172, 85.3240, 'Thamel, Kathmandu',
        27.6710, 85.3298, 'Patan Durbar Square, Lalitpur',
        'car',
        6.4,
        22
      ]
    );
    const comparisonId = compRes.rows[0].id;

    // Insert sample quotes
    const quotes = [
      { provider: 'pathao', type: 'Pathao Car', fare: 310, sim: true },
      { provider: 'yango', type: 'Comfort', fare: 285, sim: true },
      { provider: 'uber', type: 'UberGo', fare: 340, sim: true },
      { provider: 'indrive', type: 'Car', fare: 270, sim: true },
    ];

    for (const q of quotes) {
      await pool.query(
        `INSERT INTO fare_quotes
         (comparison_id, provider, provider_ride_type, fare_amount, currency, is_simulated, estimated_distance_km, estimated_duration_min, estimated_pickup_time_min)
         VALUES ($1, $2, $3, $4, 'NPR', $5, 6.4, 22, 5)`,
        [comparisonId, q.provider, q.type, q.fare, q.sim]
      );
    }

    console.log('[ridecompare] Database seeded successfully');
  } catch (err) {
    console.error('[ridecompare] Seed error:', err.message);
  } finally {
    await pool.end();
  }
}

module.exports = { run };
