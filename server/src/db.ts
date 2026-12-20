import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is missing in server/.env');
}

export const pool = new Pool({
  connectionString,
  ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
    ? false
    : { rejectUnauthorized: false },
});

export async function initDatabase() {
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
}
