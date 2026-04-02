const bcrypt = require('bcrypt');
require('dotenv').config();
const { getPool, connectDB, disconnectDB } = require('./config/database');

const addAdmin = async () => {
  try {
    await connectDB();
    const pool = getPool();

    const email = 'admin@hospital.com';
    const username = 'admin';
    const password = 'admin123';
    const firstName = 'System';
    const lastName = 'Administrator';

    // Check if admin already exists
    const [existing] = await pool.query(
      'SELECT id, email, username FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existing.length > 0) {
      console.log('Admin user already exists:');
      console.log('  ID:', existing[0].id);
      console.log('  Email:', existing[0].email);
      console.log('  Username:', existing[0].username);
      await disconnectDB();
      process.exit(0);
    }

    // Hash password and insert admin
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (email, username, password, first_name, last_name, role, phone, approval_status, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [email, username, hashedPassword, firstName, lastName, 'admin', '1234567890', 'approved', true]
    );

    console.log('Admin user created successfully!');
    console.log('  ID:', result.insertId);
    console.log('  Email:', email);
    console.log('  Username:', username);
    console.log('  Password:', password);
    console.log('\nYou can now login with these credentials.');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Failed to add admin:', error.message);
    await disconnectDB();
    process.exit(1);
  }
};

addAdmin();
