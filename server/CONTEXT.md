# server - Express + MongoDB + Socket.io backend

One job: build and maintain the REST API, Mongoose models, and real-time Socket.io layer for Left No Crumbs.

## Inputs
- Working (current state): `../docs/PROGRESS.md`
- Reference (architecture & routes): `../docs/BACKEND_BLUEPRINT.md`
- Reference (schemas & indexes): `../docs/DATABASE_SCHEMA.md`

Do NOT load: `../frontendpanels/`, `../client/`, or `../docs/LEFTNOCRUMBS.PROPOSAL.docx`.

## Process
1. Read `../docs/PROGRESS.md` and pick the next `[ ]` task in Phase 1 or Phase 2.
2. Implement models, middleware, controllers, routes, `socket.js`, and `jobs/expireListings.js` per `BACKEND_BLUEPRINT.md` and `DATABASE_SCHEMA.md`.
3. Mark the completed task `[x]` in `../docs/PROGRESS.md`.

## Outputs
- `server.js`, `config/`, `middleware/`, `models/`, `controllers/`, `routes/`, `jobs/`, `socket.js`

## Check
Run `npm run dev` (or `node server.js`), verify `GET /api/health` returns `200`, and confirm concurrent checkout on `quantity: 1` returns `201` for the first buyer and `409` for the second.
