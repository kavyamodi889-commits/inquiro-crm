/**
 * Standalone Database Provisioning & Admin Seeding Script
 * Usage: node database/seed-admin.js OR npm --prefix backend run seed
 */

const path = require('path');
// Ensure node can resolve modules from backend/node_modules regardless of current working directory
module.paths.push(path.resolve(__dirname, '../backend/node_modules'));

const bcrypt = require('bcrypt');
const fs = require('fs');

async function seedDatabase() {
  console.log('\n======================================================');
  console.log('   Inquiro CRM - Database Provisioning & Seeder');
  console.log('======================================================\n');

  // Load config & pool
  const { pool, testConnection } = require('../backend/config/db');

  const connected = await testConnection();
  if (!connected) {
    console.error('❌ Could not connect to MySQL. Verify your MySQL server is running.');
    process.exit(1);
  }

  try {
    // 1. Read & execute schema.sql
    console.log('[1/4] Applying database schema...');
    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Split and execute statements
    const statements = schemaSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      await pool.query(statement);
    }
    console.log('  ✔ Database tables (`admins`, `inquiries`) verified & indexed.');

    // 2. Provision Admin Account
    console.log('[2/4] Provisioning administrator account...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@inquiro.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword@123';
    const adminName = 'System Administrator';

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

    const [existingAdmins] = await pool.execute(
      'SELECT id, email FROM admins WHERE email = ? LIMIT 1',
      [adminEmail]
    );

    if (existingAdmins.length === 0) {
      await pool.execute(
        'INSERT INTO admins (name, email, password, created_at) VALUES (?, ?, ?, NOW())',
        [adminName, adminEmail, hashedPassword]
      );
      console.log(`  ✔ Admin account created: ${adminEmail}`);
    } else {
      await pool.execute(
        'UPDATE admins SET password = ?, updated_at = NOW() WHERE email = ?',
        [hashedPassword, adminEmail]
      );
      console.log(`  ✔ Admin credentials refreshed for: ${adminEmail}`);
    }

    // 3. Populate Sample Inquiries
    console.log('[3/4] Checking sample inquiry records...');
    const [inquiryCount] = await pool.query('SELECT COUNT(*) AS count FROM inquiries');
    const totalInquiries = inquiryCount[0].count;

    if (totalInquiries === 0) {
      console.log('  -> Table is empty. Seeding 7 realistic client inquiries...');
      const sampleInquiries = [
        [
          'Elena Rostova',
          'elena.rostova@acmetech.io',
          '+1 (555) 234-5678',
          'Web Development',
          'We require a complete revamp of our B2B SaaS marketing website with modern headless CMS integration, optimized performance, and custom interactive ROI calculators.',
          'Pending',
          -45
        ],
        [
          'Marcus Vance',
          'm.vance@vancestrategies.com',
          '+1 (555) 876-5432',
          'UI/UX Design',
          'Looking to design an intuitive multi-tenant analytics dashboard for our fintech platform. Need high-fidelity Figma components, design tokens, and a complete design system.',
          'In Progress',
          -180
        ],
        [
          'Sophia Chen',
          'sophia.c@auroralabs.org',
          '+1 (555) 432-1098',
          'Software Development',
          'We need to engineer a resilient microservices backend with asynchronous queue processing, Redis caching, and real-time WebSocket notifications for our mobile app.',
          'Completed',
          -1440
        ],
        [
          'Alexander Wright',
          'a.wright@novacorp.net',
          '+1 (555) 345-6789',
          'IT Consulting',
          'Our engineering team is migrating legacy on-prem infrastructure to a containerized Google Cloud architecture. We need a comprehensive security and cost audit before go-live.',
          'In Progress',
          -2880
        ],
        [
          'Chloe Bennett',
          'cbennett@pulsemedia.agency',
          '+1 (555) 987-6543',
          'Digital Marketing',
          'Seeking an experienced agency partner to structure a data-driven inbound conversion funnel, technical SEO optimization, and automated lifecycle email sequences.',
          'Completed',
          -4320
        ],
        [
          'David Sterling',
          'david@sterlinglogistics.com',
          '+1 (555) 654-3210',
          'Other Services',
          'Inquiring about custom CRM integration and webhook bridging between our ERP system and customer portal. Looking forward to discussing feasibility and milestones.',
          'Pending',
          -300
        ],
        [
          'Sarah Jenkins',
          'sjenkins@apexcreative.co',
          '+1 (555) 789-0123',
          'Web Development',
          'We need a high-performance customer portal where clients can submit and track design briefs with file upload capabilities and approval workflows.',
          'Pending',
          -480
        ]
      ];

      for (const item of sampleInquiries) {
        await pool.execute(
          `INSERT INTO inquiries (name, email, phone, service, message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
          item
        );
      }
      console.log(`  ✔ Seeded ${sampleInquiries.length} inquiries across all status states.`);
    } else {
      console.log(`  ✔ Existing inquiries found (${totalInquiries} records). Preserved without duplicates.`);
    }

    // 4. Verification Check
    console.log('[4/4] Finalizing verification...');
    const [finalStats] = await pool.query(`
      SELECT 
        COUNT(*) AS total,
        SUM(status = 'Pending') AS pending,
        SUM(status = 'In Progress') AS in_progress,
        SUM(status = 'Completed') AS completed
      FROM inquiries
    `);

    console.log('\n======================================================');
    console.log('   🎉 Database Setup & Seeding Completed!');
    console.log('======================================================');
    console.log(` Database: client_inquiry_system`);
    console.log(` Admin:    ${adminEmail}`);
    console.log(` Password: ${adminPassword}`);
    console.log(` Total Inquiries:       ${finalStats[0].total}`);
    console.log(`   - Pending:           ${finalStats[0].pending}`);
    console.log(`   - In Progress:       ${finalStats[0].in_progress}`);
    console.log(`   - Completed:         ${finalStats[0].completed}`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed with error:', err);
    process.exit(1);
  }
}

seedDatabase();
