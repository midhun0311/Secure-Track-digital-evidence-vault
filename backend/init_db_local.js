const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDB() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'root',
        multipleStatements: true
    });

    try {
        console.log('Connecting to MySQL...');
        
        const dbName = process.env.DB_NAME || 'securetrack';
        
        // Create DB
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log(`Database ${dbName} checked/created.`);
        
        await connection.query(`USE \`${dbName}\`;`);

        // Load Schema
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        if (fs.existsSync(schemaPath)) {
            const schemaSql = fs.readFileSync(schemaPath, 'utf8');
            await connection.query(schemaSql);
            console.log('Schema applied successfully.');
        } else {
            console.warn('schema.sql not found at', schemaPath);
        }

        // Load Seed
        const seedPath = path.join(__dirname, '..', 'database', 'seed.sql');
        if (fs.existsSync(seedPath)) {
            const seedSql = fs.readFileSync(seedPath, 'utf8');
            await connection.query(seedSql);
            console.log('Seed data applied successfully.');
        } else {
            console.warn('seed.sql not found at', seedPath);
        }

    } catch (err) {
        console.error('❌ Error during DB initialization:', err.message);
    } finally {
        await connection.end();
    }
}

initDB();
