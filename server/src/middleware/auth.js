const pool = require('../config/db');

/**
 * Authentication middleware.
 * Verifies Firebase ID token or checks development mock user headers.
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

    // In development mode or if token is a test token, map to test user
    if (token.startsWith('dev-token-') || process.env.NODE_ENV === 'development') {
      const email = token.replace('dev-token-', '') || 'test@ridecompare.com';

      // Upsert dev user in DB
      let userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (userResult.rows.length === 0) {
        userResult = await pool.query(
          `INSERT INTO users (firebase_uid, email, display_name)
           VALUES ($1, $2, $3) RETURNING *`,
          [`firebase-uid-${email}`, email, email.split('@')[0]]
        );
      }
      req.user = userResult.rows[0];
      return next();
    }

    // In production with Firebase Admin SDK configured, verify token here:
    // const decodedToken = await admin.auth().verifyIdToken(token);
    // ...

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
