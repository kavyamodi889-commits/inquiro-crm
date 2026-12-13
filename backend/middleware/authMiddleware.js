/**
 * Authentication Gate Middleware
 * Protects administrative routes by verifying active session
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Authentication required. Please sign in to access this resource.',
    code: 'UNAUTHORIZED'
  });
}

module.exports = {
  requireAuth
};
