const pool = require('../config/db');

/**
 * PATCH /api/users/me
 * Updates the authenticated user's profile (display name, phone).
 */
async function updateProfile(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    const { display_name, phone } = req.body;

    const updates = [];
    const values = [];
    let paramIdx = 1;

    if (display_name !== undefined) {
      updates.push(`display_name = $${paramIdx++}`);
      values.push(display_name);
    }
    if (phone !== undefined) {
      updates.push(`phone = $${paramIdx++}`);
      values.push(phone);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Bad request', message: 'No fields to update' });
    }

    values.push(req.user.id);

    const result = await pool.query(
      `UPDATE users
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramIdx}
       RETURNING id, firebase_uid, email, display_name, phone, updated_at`,
      values
    );

    return res.json({
      success: true,
      user: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/users/me
 * Returns the authenticated user's profile.
 */
async function getProfile(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    const result = await pool.query(
      `SELECT id, firebase_uid, email, display_name, phone, profile_image_url, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not found', message: 'User not found' });
    }

    return res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  updateProfile,
  getProfile,
};
