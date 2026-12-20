import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const db = new DatabaseSync(path.resolve(process.cwd(), 'pulselink.db'));
db.exec(`
  create table if not exists donors (
    id integer primary key autoincrement,
    name text not null,
    blood_group text not null,
    city text not null,
    available integer not null default 1
  );
`);

const cnt = db.prepare('select count(*) as c from donors').get() as { c: number };
if (cnt.c === 0) {
  db.prepare('insert into donors (name, blood_group, city, available) values (?, ?, ?, ?)').run(
    'Demo Donor', 'O+', 'Sahiwal', 1
  );
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'pulselink-api', db: 'sqlite' }));

app.get('/api/donors', (_req, res) => {
  const rows = db.prepare('select id, name, blood_group as bloodGroup, city, available from donors order by id desc').all();
  res.json(rows.map((r: any) => ({ ...r, available: Boolean(r.available) })));
});

app.post('/api/donors', (req, res) => {
  const { name, bloodGroup, city, available = true } = req.body ?? {};
  if (!name || !bloodGroup || !city) {
    return res.status(400).json({ error: 'name, bloodGroup, and city are required' });
  }
  const info = db.prepare('insert into donors (name, blood_group, city, available) values (?, ?, ?, ?)').run(
    String(name).trim(), String(bloodGroup).trim(), String(city).trim(), available ? 1 : 0
  );
  const row = db.prepare('select id, name, blood_group as bloodGroup, city, available from donors where id = ?').get(info.lastInsertRowid) as any;
  res.status(201).json({ ...row, available: Boolean(row.available) });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
