const session = require('express-session');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const isProduction = process.env.NODE_ENV === 'production';

const sessionConfig = {
  name: 'inquiro_sid',
  secret: process.env.SESSION_SECRET || 'inquiro_crm_secure_session_secret_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // Prevents client-side JavaScript access (XSS defense)
    secure: isProduction, // HTTPS required only in production
    sameSite: isProduction ? 'strict' : 'lax', // CSRF mitigation
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
};

module.exports = session(sessionConfig);
