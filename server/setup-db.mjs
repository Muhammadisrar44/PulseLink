import fs from 'node:fs';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is missing in server/.env');
}

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
    ? false
    : { rejectUnauthorized: false },
});

async function run() {
  const schemaSql = fs.readFileSync('D:\\pulselink\\database\\pulselink_auth_schema.sql', 'utf8');
  await pool.query(schemaSql);

  await pool.query(`
    create table if not exists donors (
      id bigserial primary key,
      user_id uuid references users(id) on delete set null,
      name text not null,
      blood_group text not null,
      city text not null,
      available boolean not null default true,
      created_at timestamptz not null default now()
    );
  `);

  const checkSql = fs.readFileSync('D:\\pulselink\\database\\check_users_and_logins.sql', 'utf8');
  const statements = checkSql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    const res = await pool.query(stmt);
    console.log('--- QUERY RESULT ---');
    console.table(res.rows);
  }

  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
