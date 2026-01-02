import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { env } from '../config/env.js';

async function runMigration(migrationFile: string) {
  const pool = new Pool({
    host: env.database.host,
    port: env.database.port,
    user: env.database.user,
    password: env.database.password,
    database: env.database.name,
  });

  try {
    const migrationPath = path.join(__dirname, '..', 'db', 'migrations', migrationFile);
    const sql = fs.readFileSync(migrationPath, 'utf-8');

    console.log(`Running migration: ${migrationFile}`);
    await pool.query(sql);
    console.log(`✓ Migration ${migrationFile} completed successfully`);
  } catch (error) {
    console.error(`✗ Migration ${migrationFile} failed:`, error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the credit limits migration
const migrationFile = process.argv[2] || '004_add_credit_limits.sql';
runMigration(migrationFile)
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
