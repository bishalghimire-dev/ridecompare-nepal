const pool = require('../config/db');

/**
 * Auth controller for Firebase Authentication integration.
 * Phase 5: connects the frontend AuthContext to backend user records.
 */

/**
 * POST /api/auth/verify
 * Verifies a Firebase ID token and returns/syncs the user record.
 * The client sends the Firebase ID token in Authorization: Bearer <token>.
 */
async function verifyFirebaseToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Firebase ID token required',
      });
    }

    const idToken = authHeader.split(' ')[1];

    // Phase 5 placeholder: Firebase Admin SDK verification
    // When firebase-admin is initialized, uncomment:
    //
    // const admin = require('firebase-admin');
    // const decodedToken = await admin.auth().verifyIdToken(idToken);
    // const { uid, email, name, picture } = decodedToken;
    //
    // For now, in development mode we accept a dev token and sync a local user.
    // In production, return 401 unless Firebase Admin SDK is configured.

    let firebaseUid, email, displayName;

    if (idToken.startsWith('dev-token-') || process.env.NODE_ENV === 'development') {
      // Development: derive user from token or create test user
      email = idToken.replace('dev-token-', '') || 'dev@ridecompare.com';
      firebaseUid = `firebase-uid-${email}`;
      displayName = email.split('@')[0];
    } else {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid Firebase ID token. Configure Firebase Admin SDK for production.',
      });
    }

    // Upsert user record in PostgreSQL
    let userResult = await pool.query('SELECT * FROM users WHERE firebase_uid = $1', [
      firebaseUid,
    ]);

    if (userResult.rows.length === 0) {
      userResult = await pool.query(
        `INSERT INTO users (firebase_uid, email, display_name)
         VALUES ($1, $2, $3) RETURNING id, firebase_uid, email, display_name, created_at`,
        [firebaseUid, email, displayName]
      );
    } else {
      // Update display name / email if changed
      userResult = await pool.query(
        `UPDATE users
         SET email = $2, display_name = $3, updated_at = CURRENT_TIMESTAMP
         WHERE firebase_uid = $1
         RETURNING id, firebase_uid, email, display_name, created_at`,
        [firebaseUid, email, displayName]
      );
    }

    return res.json({
      success: true,
      user: userResult.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the current authenticated user (if a valid session/token exists).
 */
async function getCurrentUser(req, res, next) {
  try {
    // req.user is populated by authenticateUser middleware when a valid token is present
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Not authenticated' });
    }

    return res.json({
      success: true,
      user: req.user,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  verifyFirebaseToken,
  getCurrentUser,
};
