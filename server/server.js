const app = require('./src/app');
const config = require('./src/config');
const db = require('./src/config/db');

const startServer = async () => {
  try {
    // Test database connection
    await db.query('SELECT NOW()');
    console.log('✅ PostgreSQL connected successfully');

    app.listen(config.port, () => {
      console.log(`\n🚀 TaskFlow API Server`);
      console.log(`   Environment: ${config.env}`);
      console.log(`   Port: ${config.port}`);
      console.log(`   URL: http://localhost:${config.port}`);
      console.log(`   Health: http://localhost:${config.port}/api/health\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.log('\n💡 Make sure PostgreSQL is running and the database exists.');
    console.log('   Run: createdb taskflow_db');
    console.log('   Then: psql -d taskflow_db -f database/schema.sql\n');
    process.exit(1);
  }
};

startServer();
