const bcrypt = require('bcrypt');
require('dotenv').config();
const { getPool, connectDB, disconnectDB } = require('./config/database');

const seedDatabase = async () => {
  try {
    await connectDB();
    const pool = getPool();

    // Clear existing data (in order of foreign key constraints)
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE audit_logs');
    await pool.query('TRUNCATE TABLE inventory');
    await pool.query('TRUNCATE TABLE pharmacy_dispensing');
    await pool.query('TRUNCATE TABLE lab_tests');
    await pool.query('TRUNCATE TABLE prescriptions');
    await pool.query('TRUNCATE TABLE appointments');
    await pool.query('TRUNCATE TABLE doctors');
    await pool.query('TRUNCATE TABLE patients');
    await pool.query('TRUNCATE TABLE users');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('Cleared existing data');

    // Create admin user
    const adminPw = await bcrypt.hash('admin123', 10);
    const [adminResult] = await pool.query(
      `INSERT INTO users (email, username, password, first_name, last_name, role, phone, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['admin@hospital.com', 'admin', adminPw, 'System', 'Administrator', 'admin', '1234567890', 'approved']
    );
    console.log('Admin user created');

    console.log('\nDatabase seeded successfully!');
    console.log('\nDefault login credentials:');
    console.log('  Admin: admin / admin123');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    await disconnectDB();
    process.exit(1);
  }
};

seedDatabase();
