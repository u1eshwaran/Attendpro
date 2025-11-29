# Employee Attendance System

Fresh setup of a full-stack attendance app.

## Tech
- Backend: Node.js + Express
- Frontend: React + Vite
- Storage: JSON files (easy local dev; swap to DB later)

## Quick Start
1. Copy `.env.example` to `.env` and adjust values.
2. Server:
   - `cd server && npm install`
   - Seed: `npm run seed`
   - Run: `npm run dev` (http://localhost:5000)
3. Client:
   - `cd client && npm install`
   - `npm run dev` (http://localhost:5173)

## API Endpoints
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Employee: `POST /api/attendance/checkin`, `POST /api/attendance/checkout`, `GET /api/attendance/my-history`, `GET /api/attendance/my-summary`, `GET /api/attendance/today`
- Manager: `GET /api/attendance/all`, `GET /api/attendance/employee/:id`, `GET /api/attendance/summary`, `GET /api/attendance/export`, `GET /api/attendance/today-status`
- Dashboard: `GET /api/dashboard/employee`, `GET /api/dashboard/manager`
