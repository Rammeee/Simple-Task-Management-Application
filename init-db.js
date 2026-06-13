const mysql = require('mysql2/promise');

async function initDatabase() {
  try {
    // Connect to MySQL without specifying a database
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Ram@2004'
    });

    console.log('Connected to MySQL server');

    // Create database if it doesn't exist
    await connection.execute('CREATE DATABASE IF NOT EXISTS taskdb');
    console.log('Database "taskdb" created or already exists');

    // Close the connection
    await connection.end();

    // Connect to the taskdb database
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'Ram@2004',
      database: 'taskdb',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Create tasks table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('Table "tasks" created or already exists');

    await pool.end();
    console.log('Database initialization complete!');

  } catch (error) {
    console.error('Error initializing database:', error.message);
    process.exit(1);
  }
}

initDatabase();
