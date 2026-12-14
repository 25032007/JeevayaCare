# JeevayaCare

An end-to-end health vitals prototype for elderly users. Users can register, sign in, view their latest health readings with clear status indicators, and simulate syncing new wearable readings.

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, React Router, plain CSS, native `fetch`
- **Backend:** Node.js, Express (CommonJS), Zod, bcrypt, jsonwebtoken, cookie-parser, dotenv
- **Data:** JSON file store (`backend/src/db/data.json`) managed by `backend/src/db/store.js`, seeded from `backend/src/db/vitals_seed.json`

## Local Setup

### Prerequisites
- Node.js 20 or 22

### 1. Configure environment variables
Copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Update `JWT_SECRET` in `backend/.env` if needed.

### 2. Install and run the backend
```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:5000`.

### 3. Install and run the frontend
In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

## API Endpoints

| Method | Path | Auth Required | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Register a new user and copy seed vitals |
| POST | `/api/auth/login` | No | Verify credentials and set HTTP-only JWT cookie |
| POST | `/api/auth/logout` | No | Clear the auth cookie |
| GET | `/api/auth/me` | Yes | Return the logged-in user's name and email |
| GET | `/api/vitals/latest` | Yes | Return the user's most recent vitals reading |
| POST | `/api/vitals/sync` | Yes | Generate, store, and return a new simulated reading |

## Vitals Thresholds

| Metric | Normal | Caution | Danger |
| --- | --- | --- | --- |
| Heart Rate (bpm) | 60–89 | 90–100 | > 100 or < 50 |
| Blood Oxygen SpO2 (%) | >= 96 | 94–95 | < 94 |

*Note: The caution ranges (Heart Rate 90–100 bpm and SpO2 94–95%) are my assumption for early warning indicators.*

Overall reading status is `WARNING` if either Heart Rate or SpO2 is in the `danger` range; otherwise `NORMAL`.

## Architecture Decisions

- **Layered backend:** Routes handle URL mapping only, controllers handle HTTP request/response, services hold pure business logic, and `db/store.js` owns all data access.
- **JSON file store behind a repository boundary:** Because of the 24-hour time limit, data is persisted to `backend/src/db/data.json` via Node's built-in `fs` module and seeded from `vitals_seed.json`. All data access goes through exported functions in `store.js`, so it can be swapped for SQLite or PostgreSQL by changing only that file.
- **JWT in an HTTP-only cookie:** Storing the token in an `httpOnly` cookie instead of `localStorage` protects it from XSS access.
- **Vite dev proxy:** Proxying `/api` to `http://localhost:5000` makes the frontend and backend appear same-origin during development so cookies work without extra CORS setup.
- **Accessible status indicators:** Readings never rely on colour alone; every status pairs colour with an icon and text label (`✔ Normal`, `⚠ Caution`, `▲ High`, `▼ Low`), alongside 18px body text, 48px vital values, and 52px minimum button height.
- **Seed readings per new user:** Registering copies the 3 seed readings for the new user so the dashboard immediately has realistic baseline data to view and sync from.

## Trade-offs Made in 24 Hours

- Uses a local JSON file (`data.json`) instead of a full database like PostgreSQL or SQLite (not suitable for concurrent production writes).
- No refresh tokens (1-hour JWT expiry).
- No automated tests.
- No rate limiting or `helmet` security headers.
- No vitals history view or charts.
- SOS alerts and nurse booking are not implemented.

## How I Used AI Tools

*[Placeholder: Describe honestly how you used AI tools during this assignment—for example, what you generated, what you reviewed, and what you tested yourself.]*

## Test Accounts

None — register a new user on `/register` to create an account and receive the initial seed readings.
