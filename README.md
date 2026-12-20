# PulseLink

Blood donor coordination & emergency response platform (React + Vite frontend, Node.js/Express backend).

## Current Status (Submission Snapshot — Work in Progress)
Submitted as a **work-in-progress** competition build:
- **Frontend (React + Vite):** Donor directory UI, filters, and navigation views are implemented.
- **Backend API (Express + SQLite):** `GET /api/health`, `GET /api/donors`, and `POST /api/donors` are working locally on `http://localhost:4000` with `pulselink.db`.
- **Remaining / Next Phase:**
  - Connect frontend `donors.ts` directly to `http://localhost:4000/api/donors` (currently still using local/mock flow in the UI).
  - Add `PATCH` / `DELETE` donor endpoints, validation, and error states.
  - Migrate/sync persistence & auth to hosted PostgreSQL (Supabase/Neon) with env setup docs.

## Run Locally
### Backend
```bash
cd server
npm install
npx tsx src/index.ts