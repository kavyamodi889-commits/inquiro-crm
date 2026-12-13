const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : '1234',
  database: process.env.DB_NAME || 'client_inquiry_system',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: 'utf8mb4'
};

// Create the primary connection pool
let pool = mysql.createPool(dbConfig);

/**
 * Diagnostic helper to verify MySQL connection and auto-recover from password mismatch
 */
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT VERSION() AS version, DATABASE() AS current_db');
    connection.release();
    console.log(`[Database] MySQL connected successfully: Version ${rows[0].version} | DB: ${rows[0].current_db}`);
    return true;
  } catch (err) {
    // If access denied (code 1045 / ER_ACCESS_DENIED_ERROR), attempt fallback password
    if (err.code === 'ER_ACCESS_DENIED_ERROR' || err.errno === 1045) {
      const altPassword = dbConfig.password === '' ? '1234' : '';
      console.warn(`[Database] Access denied with primary password. Retrying with alternate credentials...`);
      try {
        const fallbackConfig = { ...dbConfig, password: altPassword };
        const fallbackPool = mysql.createPool(fallbackConfig);
        const conn = await fallbackPool.getConnection();
        const [rows] = await conn.query('SELECT VERSION() AS version, DATABASE() AS current_db');
        conn.release();
        
        // Switch to the working pool
        pool = fallbackPool;
        console.log(`[Database] MySQL connected via fallback credentials: Version ${rows[0].version} | DB: ${rows[0].current_db}`);
        return true;
      } catch (fallbackErr) {
        console.error('[Database] Connection fallback also failed:', fallbackErr.message);
      }
    }
    console.error('[Database] Critical MySQL connection error:', err.message);
    return false;
  }
}

module.exports = {
  get pool() {
    return pool;
  },
  testConnection
};
