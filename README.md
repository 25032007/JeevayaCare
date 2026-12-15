# Healzy

Healzy is a small vitals dashboard designed around one user: an elderly person who just wants to know "Am I okay today?". Log in, see heart rate, SpO2, steps and sleep, and get one clear status at the top. Anything abnormal is flagged with an icon and text, not just a colour.

Built for the JeevayaCare Software Engineer Intern assignment (Round 2) in 24 hours.

| Login | Dashboard (warning reading) |
| --- | --- |
| ![Login page](docs/screenshots/login.png) | ![Dashboard with a warning reading](docs/screenshots/Dashboard-Warning.png) |

## How the vitals work (simulated)

There is no real wearable connected. New users get the 3 readings from `vitals_seed.json`. **Simulate Sync** creates a new reading: about 30% of the time it is abnormal (HR 101–125, SpO2 88–93), otherwise normal. Steps only go up. Only `store.js` would need to change to read from a real device or API.

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, React Router, plain CSS, native `fetch`
- **Backend:** Node.js, Express (CommonJS), Zod, bcrypt, jsonwebtoken, cookie-parser, dotenv
- **Data:** JSON file store (`backend/src/db/data.json`) managed by `backend/src/db/store.js`, seeded from `backend/src/db/vitals_seed.json`

## Architecture

```mermaid
flowchart TB
  subgraph Browser["Browser - React + Vite"]
    Pages["Pages: Login, Register, Dashboard"]
    Guard["ProtectedRoute and Navbar"]
    Api["api.js - fetch wrapper"]
  end

  subgraph Server["Express API - Node.js"]
    Routes["Routes"]
    Mw["Middleware: Zod validate, requireAuth JWT"]
    Ctrl["Controllers"]
    Svc["vitals.service - thresholds and sync logic"]
    Store["db/store.js - all data access"]
  end

  Data[("data.json, seeded from vitals_seed.json")]

  Pages --> Api
  Guard --> Api
  Api -->|"/api requests with HTTP-only cookie"| Routes
  Routes --> Mw
  Mw --> Ctrl
  Ctrl --> Svc
  Ctrl --> Store
  Store --> Data
```

### Request flow: login to Simulate Sync

```mermaid
sequenceDiagram
  participant U as User
  participant F as React app
  participant B as Express API

  U->>F: Submit login form
  F->>B: POST /api/auth/login
  B->>B: Zod validation and bcrypt compare
  B-->>F: 200 and Set-Cookie token, HttpOnly, 1 hour
  F->>B: GET /api/auth/me with cookie
  B->>B: requireAuth verifies the JWT
  B-->>F: user name for the navbar
  F->>B: GET /api/vitals/latest
  B-->>F: latest reading with status levels
  U->>F: Click Simulate Sync
  F->>B: POST /api/vitals/sync
  B-->>F: new reading, stored for this user
```

### Project structure

```
backend/src
  routes/        URL mapping only
  controllers/   HTTP request and response handling
  services/      vitals thresholds and sync logic
  schemas/       Zod validation schemas
  middleware/    validate, requireAuth, errorHandler
  db/            store.js (data access) and vitals_seed.json
frontend/src
  pages/         Login, Register, Dashboard
  components/    Navbar, AuthLayout, ProtectedRoute, VitalCard, FormField, Icon
  api.js         fetch wrapper
```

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
- **JSON file store behind a repository boundary:** Because of the 24-hour time limit, data is kept in memory and persisted to `backend/src/db/data.json` via Node's built-in `fs` module, seeded from `vitals_seed.json`. All data access goes through exported functions in `store.js`, so it can be swapped for SQLite or PostgreSQL by changing only that file.
- **JWT in an HTTP-only cookie:** Storing the token in an `httpOnly` cookie instead of `localStorage` protects it from XSS access.
- **Vite dev proxy:** Proxying `/api` to `http://localhost:5000` makes the frontend and backend appear same-origin during development so cookies work without extra CORS setup.
- **Navbar and layouts:** `ProtectedRoute` loads the user once from `/api/auth/me` and renders the `Navbar` above the page, so every protected page gets the "Welcome <name>" header and a logout button. Login and Register share an `AuthLayout`.
- **Accessible status indicators:** Readings never rely on colour alone; every status pairs colour with an icon and a text label (Normal, Caution, High, Low). The UI uses 17px body text, 38px vital values, 48px minimum button height, a high-contrast palette, a visible focus ring, a skip-to-content link and loading skeletons.
- **Seed readings per new user:** Registering copies the 3 seed readings for the new user so the dashboard immediately has realistic baseline data to view and sync from.

## Trade-offs Made in 24 Hours

- Uses a local JSON file (`data.json`) instead of a full database like PostgreSQL or SQLite (not suitable for concurrent production writes).
- No refresh tokens (1-hour JWT expiry).
- No automated tests.
- No vitals history view or charts.
- SOS alerts and nurse booking are not implemented.

## How I Used AI Tools

**AI helped with**
- Drafting code (backend structure, Zod schemas, React components) that I then reviewed, tested and edited.
- A UI redesign pass: palette, fonts, SVG icons, a status summary card, a split login/register layout and the navbar.
- A code review and an end-to-end API test (register, login, protected routes, sync).

**Decisions I made myself**
- Storage: a JSON file store (kept in memory, saved to `data.json`) behind a single `store.js` layer, chosen because of the 24-hour limit. It can be replaced with SQLite or PostgreSQL by changing only that file.
- AI suggested storing the JWT in localStorage. I chose an HTTP-only cookie instead, because JavaScript cannot read it, which protects the token from XSS.
- The caution ranges (heart rate 90–100 bpm, SpO2 94–95%) are my own assumption for early warnings. The abnormal thresholds (> 100 bpm, < 94%) come from the task.

**How I checked it**
- Tested wrong passwords, a duplicate email, invalid fields and protected endpoints without a cookie.
- Ran the full flow (Register → Login → Dashboard → Simulate Sync → Logout) in the browser on desktop.
- Checked that passwords are stored as bcrypt hashes and that no secrets are committed.
