const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mrs_db',
};

const fixTables = async () => {
  let connection;
  try {
    console.log('Connecting to mrs_db...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected!');

    // Create patient_queue table
    console.log('Creating patient_queue table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`patient_queue\` (
        \`id\` INT NOT NULL AUTO_INCREMENT,
        \`patient_id\` INT NOT NULL,
        \`doctor_id\` INT DEFAULT NULL,
        \`appointment_id\` INT DEFAULT NULL,
        \`queue_number\` INT NOT NULL,
        \`priority\` ENUM('normal', 'urgent', 'emergency') NOT NULL DEFAULT 'normal',
        \`status\` ENUM('waiting', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'waiting',
        \`check_in_time\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`called_time\` DATETIME DEFAULT NULL,
        \`completed_time\` DATETIME DEFAULT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`created_by\` INT DEFAULT NULL,
        \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_queue_patient\` (\`patient_id\`),
        INDEX \`idx_queue_status\` (\`status\`),
        INDEX \`idx_queue_priority\` (\`priority\`),
        INDEX \`idx_queue_date\` (\`check_in_time\`),
        CONSTRAINT \`fk_queue_patient\` FOREIGN KEY (\`patient_id\`) REFERENCES \`patients\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`fk_queue_doctor\` FOREIGN KEY (\`doctor_id\`) REFERENCES \`doctors\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT \`fk_queue_appointment\` FOREIGN KEY (\`appointment_id\`) REFERENCES \`appointments\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT \`fk_queue_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('patient_queue table created!');

    // Create billing table
    console.log('Creating billing table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`billing\` (
        \`id\` INT NOT NULL AUTO_INCREMENT,
        \`patient_id\` INT NOT NULL,
        \`appointment_id\` INT DEFAULT NULL,
        \`bill_number\` VARCHAR(50) NOT NULL,
        \`service_description\` VARCHAR(255) NOT NULL,
        \`amount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`discount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`total_amount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`payment_status\` ENUM('pending', 'partial', 'paid', 'cancelled') NOT NULL DEFAULT 'pending',
        \`payment_method\` ENUM('cash', 'card', 'insurance', 'mobile') DEFAULT NULL,
        \`paid_amount\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`receipt_number\` VARCHAR(50) DEFAULT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`created_by\` INT DEFAULT NULL,
        \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`uk_billing_bill_number\` (\`bill_number\`),
        INDEX \`idx_billing_patient\` (\`patient_id\`),
        INDEX \`idx_billing_status\` (\`payment_status\`),
        INDEX \`idx_billing_date\` (\`created_at\`),
        CONSTRAINT \`fk_billing_patient\` FOREIGN KEY (\`patient_id\`) REFERENCES \`patients\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`fk_billing_appointment\` FOREIGN KEY (\`appointment_id\`) REFERENCES \`appointments\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE,
        CONSTRAINT \`fk_billing_created_by\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('billing table created!');

    console.log('\nBoth tables created successfully!');
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('Failed:', error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
};

fixTables();
