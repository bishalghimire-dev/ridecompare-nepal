const comparisonEngine = require('../services/comparisonEngine');
const pool = require('../config/db');

/**
 * Compare fares across providers and optionally save to history if user is authenticated.
 */
async function compareFares(req, res, next) {
  try {
    const { pickup, destination, rideType } = req.body;

    if (!pickup || !destination || !pickup.lat || !pickup.lng || !destination.lat || !destination.lng) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Pickup and destination coordinates (lat, lng, address) are required.',
      });
    }

    const normalizedRideType = rideType === 'bike' ? 'bike' : 'car';

    // 1. Get fare quotes from all providers
    const { quotes, cheapest } = await comparisonEngine.compareFares({
      pickup,
      destination,
      rideType: normalizedRideType,
    });

    let comparisonId = null;

    // 2. If user is authenticated, save comparison and quotes to database
    if (req.user && req.user.id) {
      try {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');

          const compResult = await client.query(
            `INSERT INTO comparison_history
             (user_id, pickup_lat, pickup_lng, pickup_address, destination_lat, destination_lng, destination_address, ride_type, estimated_distance_km, estimated_duration_min)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING id`,
            [
              req.user.id,
              pickup.lat,
              pickup.lng,
              pickup.address || 'Pickup location',
              destination.lat,
              destination.lng,
              destination.address || 'Destination location',
              normalizedRideType,
              cheapest.estimatedDistanceKm,
              cheapest.estimatedDurationMin,
            ]
          );

          comparisonId = compResult.rows[0].id;

          for (const q of quotes) {
            await client.query(
              `INSERT INTO fare_quotes
               (comparison_id, provider, provider_ride_type, fare_amount, currency, is_simulated, estimated_distance_km, estimated_duration_min, estimated_pickup_time_min, provider_response)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
              [
                comparisonId,
                q.provider,
                q.providerRideType,
                q.fareAmount,
                q.currency,
                q.isSimulated,
                q.estimatedDistanceKm,
                q.estimatedDurationMin,
                q.estimatedPickupTimeMin,
                JSON.stringify(q.providerResponse),
              ]
            );
          }

          await client.query('COMMIT');
        } catch (dbErr) {
          await client.query('ROLLBACK');
          console.error('[comparison-controller] Failed to save comparison to DB:', dbErr.message);
        } finally {
          client.release();
        }
      } catch (err) {
        console.error('[comparison-controller] DB connection error during save:', err.message);
      }
    }

    return res.json({
      success: true,
      comparisonId,
      request: {
        pickup,
        destination,
        rideType: normalizedRideType,
      },
      quotes,
      cheapest,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get comparison history for the authenticated user.
 */
async function getHistory(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    const result = await pool.query(
      `SELECT ch.*,
        (SELECT json_agg(fq.*) FROM fare_quotes fq WHERE fq.comparison_id = ch.id) as quotes
       FROM comparison_history ch
       WHERE ch.user_id = $1
       ORDER BY ch.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );

    return res.json({
      success: true,
      count: result.rows.length,
      history: result.rows,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  compareFares,
  getHistory,
};
