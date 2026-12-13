const app = require('./app');
const { testConnection, pool } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('\n======================================================');
  console.log('   Inquiro CRM - Express REST API Server Bootstrap');
  console.log('======================================================\n');

  // Verify MySQL connectivity before binding HTTP port
  console.log('[1/2] Verifying MySQL connection...');
  const dbConnected = await testConnection();

  if (!dbConnected) {
    console.error('❌ FATAL: Database connection failed. Server startup aborted.');
    process.exit(1);
  }

  // Bind HTTP server
  console.log('[2/2] Initializing HTTP server...');
  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Inquiro API Server running on: http://localhost:${PORT}`);
    console.log(`   - Environment:   ${process.env.NODE_ENV || 'development'}`);
    console.log(`   - Health check:  http://localhost:${PORT}/api/health`);
    console.log(`   - Allowed CORS:  ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    console.log('======================================================\n');
  });

  // Graceful shutdown handling
  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      console.log('HTTP server closed.');
      try {
        await pool.end();
        console.log('MySQL connection pool closed.');
      } catch (err) {
        console.error('Error closing MySQL pool:', err.message);
      }
      process.exit(0);
    });

    // Force exit after 5 seconds if graceful shutdown hangs
    setTimeout(() => {
      console.error('Forcefully terminating server.');
      process.exit(1);
    }, 5000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
