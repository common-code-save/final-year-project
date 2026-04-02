const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

const setupDatabase = async () => {
  let connection;
  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL successfully!');

    // Create database
    console.log('Creating database mrs_db...');
    await connection.query("CREATE DATABASE IF NOT EXISTS `mrs_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    console.log('Database mrs_db created (or already exists)');

    // Select the database
    await connection.query("USE `mrs_db`");
    console.log('Selected database mrs_db');

    // Read and execute schema
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const statement of statements) {
      if (statement.toUpperCase().includes('CREATE DATABASE') || statement.toUpperCase().includes('USE ')) {
        continue;
      }
      try {
        await connection.query(statement);
      } catch (err) {
        if (!err.message.includes('already exists')) {
          console.error('Error executing statement:', err.message);
        }
      }
    }

    // Run migrations for existing databases
    console.log('Running migrations...');
    try {
      await connection.query("ALTER TABLE `users` ADD COLUMN `profile_picture` VARCHAR(500) DEFAULT NULL");
      console.log('  - profile_picture column: added');
    } catch (err) {
      if (err.message.includes('Duplicate column')) {
        console.log('  - profile_picture column: already exists');
      } else {
        console.log('  - profile_picture column:', err.message);
      }
    }
    try {
      await connection.query("ALTER TABLE `users` MODIFY COLUMN `role` ENUM('admin', 'doctor', 'nurse', 'patient', 'lab_technician', 'pharmacist', 'receptionist') NOT NULL");
      console.log('  - role ENUM updated: OK');
    } catch (err) {
      console.log('  - role ENUM:', err.message);
    }

    // Migration: Student registration fields
    console.log('Running student registration migrations...');
    const studentMigrations = [
      { sql: "ALTER TABLE `patients` ADD COLUMN `first_name` VARCHAR(255) DEFAULT NULL", label: 'first_name column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `last_name` VARCHAR(255) DEFAULT NULL", label: 'last_name column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `age` INT DEFAULT NULL", label: 'age column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `campus` VARCHAR(100) DEFAULT NULL", label: 'campus column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `department` VARCHAR(255) DEFAULT NULL", label: 'department column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `dorm_no` VARCHAR(50) DEFAULT NULL", label: 'dorm_no column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `block_no` VARCHAR(50) DEFAULT NULL", label: 'block_no column' },
      { sql: "ALTER TABLE `patients` ADD COLUMN `student_id` VARCHAR(50) DEFAULT NULL", label: 'student_id column' },
      { sql: "ALTER TABLE `patients` ADD UNIQUE KEY `uk_patients_student_id` (`student_id`)", label: 'student_id unique key' },
    ];
    for (const migration of studentMigrations) {
      try {
        await connection.query(migration.sql);
        console.log(`  - ${migration.label}: added`);
      } catch (err) {
        if (err.message.includes('Duplicate') || err.message.includes('already exists') || err.message.includes('Duplicate key')) {
          console.log(`  - ${migration.label}: already exists`);
        } else {
          console.log(`  - ${migration.label}: ${err.message}`);
        }
      }
    }

    // Migration: system_config table
    console.log('Running system config migrations...');
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS \`system_config\` (
          \`id\` INT NOT NULL AUTO_INCREMENT,
          \`config_key\` VARCHAR(100) NOT NULL,
          \`config_value\` JSON NOT NULL,
          \`updated_by\` INT DEFAULT NULL,
          \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (\`id\`),
          UNIQUE KEY \`uk_system_config_key\` (\`config_key\`),
          CONSTRAINT \`fk_system_config_updated_by\` FOREIGN KEY (\`updated_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log('  - system_config table: OK');
    } catch (err) {
      console.log('  - system_config table:', err.message);
    }

    console.log('All tables created successfully!');
    console.log('\nYou can now run: npm run seed');
    console.log('Then start the server with: npm run dev');

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('Database setup failed:', error.message);
    console.error('\nMake sure WAMP Server is running and MySQL is started.');
    if (connection) await connection.end();
    process.exit(1);
  }
};

setupDatabase();
