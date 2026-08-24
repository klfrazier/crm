# Personal CRM

A simple, local, single-user sales CRM. Track the companies and people you sell to, the deals in
progress, and the conversations and follow-ups along the way — no accounts, no cloud, no internet
needed. Everything runs on your machine and is stored in a local SQLite database.

## Getting started

Requirements: [Node.js](https://nodejs.org) 20 or newer.

Start the app (first time and every time):

```sh
npm install && npm start
```

Then open **http://localhost:5173** in your browser.

- On first launch the database (`data/crm.db`) is created and filled with realistic sample data.
- `npm start` runs the API (port 3001) and the web app (port 5173) together.
- Your data is kept in `data/crm.db`. Delete that file to start over with the sample data.

## What's inside

- **Dashboard** — deals won per month, revenue won per month, pipeline value by stage (total and
  probability-weighted expected revenue), recent activity, and your upcoming and overdue follow-up
  tasks.
- **Organizations** — the companies you do business with. Search, add, edit, delete; each
  organization shows its contacts and deals.
- **Contacts** — the people you deal with. Search, add, edit, delete, and filter by status
  (lead / qualified / customer). Each contact shows their organization and an activity timeline.
- **Deals** — the sales you're working on. Search, add, edit, delete. Each deal records its stage,
  value, probability, organization, primary contact and close date.
- **Pipeline** — a drag-and-drop board with one column per stage
  (New → Qualified → Proposal → Negotiation → Won → Lost). Drag a deal to a new column to change
  its stage; column counts and totals update automatically.
- **Activities & tasks** — from any contact or deal, log a note, call or email, optionally with a
  follow-up due date. Due activities become tasks on the dashboard, where you can mark them done.

## Development

```sh
npm test          # run the unit tests (vitest)
npm run typecheck # type-check the client and server
npm run build     # type-check and build the client into dist/
```

Project layout:

- `server/` — Express + better-sqlite3 API (`index.ts`, `routes.ts`, `repo.ts`, `seed.ts`, `db.ts`)
- `src/` — React + TypeScript UI (Vite)
- `shared/` — types and constants shared by client and server
- `tests/` — unit tests for the data layer

The web dev server proxies `/api` to the API on port 3001, so a single `npm start` is all you need.
The API also serves the built `dist/` folder when it exists, so the production build works from the
single port 3001 as well.