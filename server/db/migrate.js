import fs from 'fs/promises';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const migrationsDir = path.resolve(__dirname, 'migrations');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'beautivo_user',
  password: process.env.DB_PASSWORD || 'beautivo_pass',
  database: process.env.DB_NAME || 'beautivo',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  multipleStatements: true,
});

async function ensureMigrationsTable(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
}

async function getAppliedMigrations(connection) {
  const [rows] = await connection.query('SELECT name FROM schema_migrations ORDER BY name ASC');
  return new Set(rows.map((row) => row.name));
}

async function applyMigration(connection, fileName, sql) {
  await connection.query(sql);
  await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [fileName]);
  console.log(`Applied migration: ${fileName}`);
}

async function runMigrations() {
  const connection = await pool.getConnection();

  try {
    await ensureMigrationsTable(connection);
    const appliedMigrations = await getAppliedMigrations(connection);

    const migrationFiles = (await fs.readdir(migrationsDir))
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const migrationFile of migrationFiles) {
      if (appliedMigrations.has(migrationFile)) {
        console.log(`Skipping already applied migration: ${migrationFile}`);
        continue;
      }

      const migrationPath = path.join(migrationsDir, migrationFile);
      const migrationSql = await fs.readFile(migrationPath, 'utf8');
      await applyMigration(connection, migrationFile, migrationSql);
    }

    console.log('All migrations applied successfully.');
  } finally {
    connection.release();
    await pool.end();
  }
}

runMigrations().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
