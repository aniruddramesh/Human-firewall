# Human Firewall - Social Engineering Attack Simulation Platform

Human Firewall is a complete local phishing-simulation lab built with FastAPI, React, Tailwind CSS, Axios, React Router, and SQLite. It simulates phishing emails inside an in-app inbox, tracks user behavior, stores demo credential submissions, calculates risk scores, and exposes separate dashboards for admins and users.

## Folder Structure

```text
Human-firewall/
├── backend/
│   ├── routers/
│   │   ├── admin.py
│   │   ├── auth.py
│   │   ├── campaigns.py
│   │   ├── tracking.py
│   │   └── user.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── seed.py
│   ├── security.py
│   └── services.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── main.py
├── requirements.txt
└── README.md
```

## Features

- Admin and user login with JWT authentication
- Campaign creation and simulated inbox delivery
- Fake login page for phishing simulation
- Tracking for email open, link click, and credential entry
- Risk scoring with Low, Medium, and High levels
- Admin dashboard with click and credential-submission metrics
- User dashboard with inbox, activity history, and risk report
- Awareness page that explains phishing indicators after the simulation
- Seeded sample data on first backend startup

## Seeded Accounts

- Admin: `admin@humanfirewall.example.com` / `Admin@123`
- User: `alice@humanfirewall.example.com` / `User@1234`
- User: `bob@humanfirewall.example.com` / `User@1234`

## SQLite Setup

- The database is SQLite only.
- The file is created automatically at `backend/human_firewall.db`.
- Tables are created on backend startup through SQLAlchemy ORM.
- Sample users, one phishing campaign, and seeded inbox emails are inserted automatically the first time the backend runs.
- Optional: set `HUMAN_FIREWALL_DB_URL` to point at another SQLite file if you want to test with a different local database location.

## Backend Setup

1. Open a terminal in the project root.
2. Install Python dependencies:

```bash
py -3 -m pip install -r requirements.txt
```

3. Start the FastAPI backend:

```bash
py -3 -m uvicorn main:app --reload
```

The backend will run on `http://127.0.0.1:8000`.

## Frontend Setup

1. Open a second terminal.
2. Move into the frontend directory:

```bash
cd frontend
```

3. Install frontend dependencies:

```bash
npm install
```

4. Start the Vite frontend:

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`.

## Main User Flows

### Admin Flow

1. Sign in as the seeded admin.
2. Open the Admin Dashboard to review current metrics.
3. Open Campaign Builder.
4. Create a phishing campaign and deliver it to all users or selected users.
5. Watch click rates, credential submissions, and risk levels update.

### User Flow

1. Sign in as Alice or Bob.
2. Open the Inbox page.
3. Select the seeded phishing email.
4. Click the tracking link to open the fake login page.
5. Submit demo credentials.
6. Review the Awareness page and Risk Report.

## Core API Endpoints

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `POST /campaign/create`
- `GET /campaigns`
- `POST /simulate/send`
- `GET /track/click`
- `POST /track/credentials`
- `GET /track/awareness/{token}`
- `GET /admin/stats`
- `GET /admin/users`
- `GET /user/inbox`
- `POST /user/inbox/{email_id}/open`
- `GET /user/risk`

## Notes

- No real emails are sent. All phishing content is delivered inside the in-app inbox UI.
- Credential capture is for demo purposes only and is stored in the SQLite database so the awareness flow can be demonstrated locally.
- CORS is preconfigured for `http://localhost:5173` and `http://127.0.0.1:5173`.
