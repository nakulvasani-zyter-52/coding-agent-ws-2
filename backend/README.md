# Issue Tracker Backend

REST API backend for the issue tracker, built with Express and SQLite (better-sqlite3).

## Prerequisites

- Node.js >= 20

## Install

```bash
cd backend
npm install
```

## Start

```bash
cd backend
npm start
```

The server binds to `127.0.0.1:3000` by default. Override with:

```bash
PORT=8080 npm start
```

The database file is stored at `backend/data/issues.db` (created on first start). Override with:

```bash
DB_PATH=/path/to/database.db npm start
```

## API

All endpoints are under `/api/v1`. See the integration brief for the full contract.

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/issues | Create an issue |
| GET | /api/v1/issues | List issues (optional `?status=` filter) |
| GET | /api/v1/issues/:id | Get a single issue |
| PATCH | /api/v1/issues/:id/status | Advance issue status |
| POST | /api/v1/issues/:id/comments | Add a comment |
| GET | /api/v1/issues/:id/comments | List comments for an issue |
| GET | /api/v1/summary | Per-status count summary |

## Static Frontend

The server serves static files from `../frontend/dist` at `/`. Non-API paths fall through to `index.html` for SPA routing.

## Project Structure

```
backend/
├── package.json          # Dependencies and scripts
├── data/                 # SQLite database (created at runtime)
├── src/
│   ├── server.js         # Express app setup, static serving, startup
│   ├── db/
│   │   └── connection.js # Database connection and schema initialization
│   ├── models/
│   │   ├── issue.js      # Issue CRUD and status summary queries
│   │   └── comment.js    # Comment CRUD queries
│   ├── routes/
│   │   ├── issues.js     # Issue endpoints
│   │   ├── comments.js   # Comment endpoints
│   │   └── summary.js    # Summary endpoint
│   ├── validation/
│   │   ├── issues.js     # Issue input and transition validation
│   │   └── comments.js   # Comment input validation
│   └── middleware/
│       └── error-handler.js  # Global error handler
└── README.md
```
