const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'zap-db-container',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123',
  database: process.env.DB_NAME || 'securitylab',
  port: 5432,
});

module.exports = pool;
