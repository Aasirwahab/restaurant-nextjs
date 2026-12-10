// Applies SQL files to DATABASE_URL in one transaction.
// Usage: node --env-file=.env.local scripts/db-apply.mjs db/migrations/0001_init.sql db/seed.sql
import { readFileSync } from 'node:fs';
import { Pool } from '@neondatabase/serverless';

const files = process.argv.slice(2);
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
if (!files.length) throw new Error('Pass one or more .sql files');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query('begin');
  for (const file of files) {
    await client.query(readFileSync(file, 'utf8'));
    console.log(`applied ${file}`);
  }
  await client.query('commit');
} catch (error) {
  await client.query('rollback');
  throw error;
} finally {
  client.release();
  await pool.end();
}
