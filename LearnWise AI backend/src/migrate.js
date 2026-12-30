import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const migrationDir = path.resolve(here, '../sql/migrations');
const files = [
  '20261229_p0_assessment.sql',
  '20261229_teacher_workflows.sql',
];

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Add it to the backend .env file.');
  process.exitCode = 1;
} else {
  try {
    await pool.query('SELECT 1');
    for (const file of files) {
      const sql = await fs.readFile(path.join(migrationDir, file), 'utf8');
      await pool.query(sql);
      console.log(`Applied/verified ${file}`);
    }
    console.log('Database migrations completed successfully.');
  } catch (error) {
    console.error('Database migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
