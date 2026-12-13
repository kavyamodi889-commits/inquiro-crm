'use strict';
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

/**
 * Administrator Login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const lookupEmail = (email.trim().toLowerCase() === 'admin') ? 'admin@inquiro.com' : email.trim().toLowerCase();

    const [admins] = await pool.execute(
      'SELECT id, name, email, password FROM admins WHERE LOWER(email) = ? LIMIT 1',
      [lookupEmail]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const admin = admins[0];
    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.adminId    = admin.id;
      req.session.adminEmail = admin.email;
      req.session.adminName  = admin.name;
      req.session.loginTime  = new Date().toISOString();

      return res.status(200).json({
        success: true,
        message: 'Authentication successful. Welcome back.',
        data: { admin: { id: admin.id, name: admin.name, email: admin.email } }
      });
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Administrator Logout
 */
async function logout(req, res, next) {
  try {
    if (!req.session) {
      return res.status(200).json({ success: true, message: 'Successfully logged out.' });
    }
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('inquiro_sid');
      return res.status(200).json({
        success: true,
        message: 'Session terminated. Successfully logged out.'
      });
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get Current Authenticated Administrator
 */
async function getMe(req, res, next) {
  try {
    if (!req.session || !req.session.adminId) {
      return res.status(401).json({
        success: false,
        message: 'No active session found.',
        code: 'UNAUTHORIZED'
      });
    }

    const [admins] = await pool.execute(
      'SELECT id, name, email, created_at FROM admins WHERE id = ? LIMIT 1',
      [req.session.adminId]
    );

    if (admins.length === 0) {
      req.session.destroy();
      return res.status(401).json({
        success: false,
        message: 'Administrator account no longer exists.',
        code: 'USER_NOT_FOUND'
      });
    }

    return res.status(200).json({ success: true, data: { admin: admins[0] } });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/auth/change-password
 * Admin: Change own password with current-password verification.
 * Does NOT destroy the session — the client handles logout after success.
 */
async function changePassword(req, res, next) {
  try {
    const adminId = req.session && req.session.adminId;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
        code: 'UNAUTHORIZED'
      });
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;

    // ── Server-side validation ──────────────────────────────────────────────
    const errors = {};

    if (!currentPassword || !String(currentPassword).trim()) {
      errors.currentPassword = 'Current password is required.';
    }

    if (!newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(newPassword)) {
      errors.newPassword = 'Must contain at least one uppercase letter.';
    } else if (!/[a-z]/.test(newPassword)) {
      errors.newPassword = 'Must contain at least one lowercase letter.';
    } else if (!/[0-9]/.test(newPassword)) {
      errors.newPassword = 'Must contain at least one number.';
    } else if (!/[^A-Za-z0-9]/.test(newPassword)) {
      errors.newPassword = 'Must contain at least one special character.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword && confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(422).json({
        success: false,
        message: 'Please fix the errors below.',
        errors,
        code: 'VALIDATION_ERROR'
      });
    }

    // ── Verify current password ─────────────────────────────────────────────
    const [admins] = await pool.execute(
      'SELECT id, password FROM admins WHERE id = ? LIMIT 1',
      [adminId]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found. Please log in again.',
        code: 'USER_NOT_FOUND'
      });
    }

    const isCurrentCorrect = await bcrypt.compare(currentPassword, admins[0].password);
    if (!isCurrentCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
        errors: { currentPassword: 'Current password is incorrect.' },
        code: 'WRONG_CURRENT_PASSWORD'
      });
    }

    // Guard: new password must differ from current
    const isSameAsOld = await bcrypt.compare(newPassword, admins[0].password);
    if (isSameAsOld) {
      return res.status(422).json({
        success: false,
        message: 'New password must be different from your current password.',
        errors: { newPassword: 'New password cannot be the same as your current password.' },
        code: 'SAME_PASSWORD'
      });
    }

    // ── Hash & persist new password ─────────────────────────────────────────
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const [updateResult] = await pool.execute(
      'UPDATE admins SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, adminId]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(500).json({
        success: false,
        message: 'Password update failed. Please try again.',
        code: 'UPDATE_FAILED'
      });
    }

    // ── Success: return new hashed credential info (no session destroy) ─────
    // The client will manually log out so the user can sign back in
    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please sign out and log back in with your new password.',
      data: { passwordChanged: true }
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  logout,
  getMe,
  changePassword
};
