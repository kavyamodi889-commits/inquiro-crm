'use strict';
/**
 * migrate-notifications.js
 * Creates the inquiry_notifications table and populates
 * confirmation messages for all existing inquiries.
 * Run once: node database/migrate-notifications.js
 */

const path = require('path');
// Allow resolution of mysql2 from backend/node_modules
module.paths.push(path.resolve(__dirname, '../backend/node_modules'));

const mysql = require('mysql2/promise');

const DB_CONFIG = { host: 'localhost', port: 3306, user: 'root', database: 'client_inquiry_system' };
const PASSWORDS = ['1234', '', 'root', 'password'];

async function getConnection() {
  for (const password of PASSWORDS) {
    try {
      const conn = await mysql.createConnection({ ...DB_CONFIG, password });
      await conn.ping();
      console.log(`[DB] Connected with password: "${password ? '****' : '(empty)'}"`);
      return conn;
    } catch { /* try next */ }
  }
  throw new Error('Could not connect to MySQL. Check credentials.');
}

async function run() {
  const conn = await getConnection();

  // 1. Create the notifications table
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS inquiry_notifications (
      id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      inquiry_id    INT UNSIGNED NOT NULL,
      recipient_email VARCHAR(150) NOT NULL,
      type          ENUM('submission_confirmation','status_update') NOT NULL,
      subject       VARCHAR(255) NOT NULL,
      message       TEXT NOT NULL,
      sent_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_inquiry_id (inquiry_id),
      CONSTRAINT fk_inquiry_notif
        FOREIGN KEY (inquiry_id) REFERENCES inquiries(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('[DB] Table inquiry_notifications ensured.');

  // 2. Back-fill confirmation notifications for existing inquiries
  const [inquiries] = await conn.execute(
    'SELECT id, name, email, service FROM inquiries ORDER BY id'
  );

  let inserted = 0;
  for (const inq of inquiries) {
    const ticketId = `#INQ-${String(inq.id).padStart(4, '0')}`;
    const subject  = `[Inquiro] Inquiry Confirmation ${ticketId}`;
    const message  =
      `Hello ${inq.name},\n\n` +
      `We have successfully received your inquiry for "${inq.service}".\n` +
      `Your reference ticket is ${ticketId}.\n\n` +
      `Our team is reviewing your requirements and will follow up with you shortly.\n\n` +
      `You can track the real-time status of your inquiry at any time using your Ticket ID and registered email address.\n\n` +
      `Thank you for choosing Inquiro.\n\n` +
      `— The Inquiro Team`;

    // Only insert if no confirmation exists yet for this inquiry
    const [existing] = await conn.execute(
      `SELECT id FROM inquiry_notifications
       WHERE inquiry_id = ? AND type = 'submission_confirmation' LIMIT 1`,
      [inq.id]
    );

    if (existing.length === 0) {
      // Fetch the inquiry's created_at so the notification timestamp matches the submission time
      const [ts] = await conn.execute('SELECT created_at FROM inquiries WHERE id = ? LIMIT 1', [inq.id]);
      const sentAt = ts[0]?.created_at || new Date();
      await conn.execute(
        `INSERT INTO inquiry_notifications (inquiry_id, recipient_email, type, subject, message, sent_at)
         VALUES (?, ?, 'submission_confirmation', ?, ?, ?)`,
        [inq.id, inq.email, subject, message, sentAt]
      );
      inserted++;
    }
  }

  console.log(`[DB] Back-filled ${inserted} confirmation notification(s) for ${inquiries.length} existing inquiries.`);

  await conn.end();
  console.log('[DB] Migration complete. Connection closed.');
}

run().catch(err => {
  console.error('[FATAL]', err.message);
  process.exit(1);
});
