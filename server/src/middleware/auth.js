const pool = require('../config/db');

/**
 * Authentication middleware.
 * Verifies Firebase ID token or checks development mock user headers.
 *
 * - Public endpoints (e.g. /api/compare without auth) allow req.user = null.
 * - Protected endpoints (e.g. /api/history) require a valid token.
 *
 * Phase 5: when Firebase Admin SDK is configured, replace the dev-token
 * branch with admin.auth().verifyIdToken(token).
 */
async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Allow unauthenticated requests for public comparison
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];

    // Development mode: accept dev tokens (dev-token-<email>) as authenticated users
    if (token.startsWith('dev-token-') || process.env.NODE_ENV === 'development') {
      const email = token.startsWith('dev-token-')
        ? token.replace('dev-token-', '')
        : 'dev@ridecompare.com';
      const firebaseUid = `firebase-uid-${email}`;
      const displayName = email.split('@')[0];

      // Upsert dev user in DB
      let userResult = await pool.query('SELECT * FROM users WHERE firebase_uid = $1', [
        firebaseUid,
      ]);
      if (userResult.rows.length === 0) {
        userResult = await pool.query(
          `INSERT INTO users (firebase_uid, email, display_name)
           VALUES ($1, $2, $3) RETURNING *`,
          [firebaseUid, email, displayName]
        );
      } else {
        userResult = await pool.query(
          `UPDATE users
           SET email = $2, display_name = $3, updated_at = CURRENT_TIMESTAMP
           WHERE firebase_uid = $1
           RETURNING *`,
          [firebaseUid, email, displayName]
        );
      }
      req.user = userResult.rows[0];
      return next();
    }

    // Production with Firebase Admin SDK: verify the ID token here.
    // const decodedToken = await admin.auth().verifyIdToken(token);
    // const userResult = await pool.query(... upsert using decodedToken.uid ...);
    // req.user = userResult.rows[0];

    req.user = null;
    return next();
  } catch (err) {
    console.error('[auth-middleware] Authentication error:', err.message);
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid authentication token' });
  }
}

module.exports = {
  authenticateUser,
};
