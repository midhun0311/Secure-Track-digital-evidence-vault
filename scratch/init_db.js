const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../backend/.env' });

async function initDB() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
    });

    try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'securetrack'}\`;`);
        console.log(`Database ${process.env.DB_NAME || 'securetrack'} created or already exists.`);
    } catch (err) {
        console.error('Error creating database:', err.message);
    } finally {
        await connection.end();
    }
}

initDB();
