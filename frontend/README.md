# Issue Tracker — Frontend

React + TypeScript single-page application for the issue tracker. Communicates
with the backend over the shared `/api/v1` HTTP contract. Intended to be served
as static assets by the same process that answers the API (same-origin, no CORS
configuration required).

## Tech stack

| Concern | Choice |
|---|---|
| Framework | React 18 |
| Language | TypeScript 5 |
| Build tool | Vite 5 |
| Routing | component-state (no URL router dependency) |
| HTTP | native `fetch` |
| Styling | plain CSS with custom property design tokens |

## Prerequisites

Node.js 18 or later (tested with Node.js 22). No global installs required
beyond Node and npm.

## Install dependencies

```bash
cd frontend
npm install
```

## Run the build

```bash
npm run build
```

Output is written to `./frontend/dist` — a self-contained HTML + JS + CSS
bundle ready to be served at `/` by the backend.

## Development server (optional)

For local UI development while the backend is running on port 8000:

```bash
npm run dev
```

Vite proxies all `/api/*` requests to `http://localhost:8000`, so the UI
behaves exactly as it does when served by the backend.

Open `http://localhost:5173` in a browser.

## API address resolution

The frontend resolves the backend address at **runtime** (never hardcoded):

1. `?endpoint=<url>` query parameter — explicit override for cross-origin testing
2. `window.__API_BASE__` — injected by a hosting page or server
3. `window.location.origin` — **default**; assumes the page is served by the
   same process that answers `/api/v1`

The resolved address is shown in the top-right corner of the UI.

## Component map

| File | Responsibility |
|---|---|
| `src/components/IssueList.tsx` | Filterable list of issues |
| `src/components/IssueDetail.tsx` | Single-issue view with all sections |
| `src/components/IssueForm.tsx` | Create-issue form |
| `src/components/CommentList.tsx` | Thread of comments on an issue |
| `src/components/CommentForm.tsx` | Post-a-comment form |
| `src/components/StatusSummary.tsx` | Per-status count cards |
| `src/components/StatusTransition.tsx` | Advance-status button with error display |
| `src/api/client.ts` | Origin-resolving fetch wrapper |
| `src/api/issues.ts` | Typed API functions for all endpoints |
| `src/types/index.ts` | Shared domain types |
| `src/styles/global.css` | Design tokens + base styles |
| `src/styles/components.css` | Component-specific styles |
