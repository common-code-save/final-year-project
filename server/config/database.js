const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mrs_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
};

let pool = null;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
};

const connectDB = async () => {
  try {
    const connection = await getPool().getConnection();
    console.log(`MySQL connected: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`Database: ${dbConfig.database}`);
    connection.release();
  } catch (error) {
    console.error('MySQL connection failed:', error.message);
    console.error('Please ensure:');
    console.error('  1. WAMP Server is running');
    console.error('  2. MySQL service is started in WAMP');
    console.error('  3. Database "mrs_db" exists (run setup script)');
    console.error(`  4. Host: ${dbConfig.host}:${dbConfig.port}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};

module.exports = {
  getPool,
  connectDB,
  disconnectDB
};
