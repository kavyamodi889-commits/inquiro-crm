'use strict';
const path = require('path');
module.paths.push(path.resolve(__dirname, '../backend/node_modules'));
const mysql = require('mysql2/promise');

async function migrate() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '1234',
    database: 'client_inquiry_system'
  });

  console.log('[DB] Connected.');

  // Check columns of inquiry_notifications
  const [cols] = await conn.execute('SHOW COLUMNS FROM inquiry_notifications');
  const colNames = cols.map(c => c.Field);

  if (!colNames.includes('channel')) {
    console.log('[DB] Adding channel column...');
    await conn.execute(`
      ALTER TABLE inquiry_notifications
      ADD COLUMN channel ENUM('email', 'whatsapp') NOT NULL DEFAULT 'email' AFTER recipient_email
    `);
    console.log('[DB] channel column added.');
  } else {
    console.log('[DB] channel column already exists.');
  }

  // Also modify type column to allow 'whatsapp_alert'
  await conn.execute(`
    ALTER TABLE inquiry_notifications
    MODIFY COLUMN type ENUM('submission_confirmation', 'status_update', 'whatsapp_alert') NOT NULL DEFAULT 'submission_confirmation'
  `);
  console.log('[DB] type ENUM updated to include whatsapp_alert.');

  await conn.end();
  console.log('[DB] Migration finished.');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
