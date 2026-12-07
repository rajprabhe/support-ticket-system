# Helpline – Support Ticket Management System

A full-stack support desk built with **React + TypeScript (Vite)**, **Express + TypeScript**, **MongoDB (Mongoose)** and **Socket.IO**.
Users create and track their own tickets; administrators see every ticket, filter/search them, change statuses and watch live dashboard statistics.

> **AI assistance:** this project was generated with the help of an AI assistant (Claude) from a written specification.
> See *Known limitations* for what has and has not been verified.

## Features

**Users** – register / log in (optional "keep me signed in"), dashboard with live counts, My Tickets (search, status/priority filter, sort, server-side pagination), create / view / edit / delete tickets (edit and delete only while **Open**, enforced on the server).

**Administrators** – admin dashboard (totals, status & priority distribution, recent tickets, recent activity), All Tickets (debounced search, filters, sort, pagination, filters kept in the URL), ticket details with creator info, explicit status change (Open / In Progress / Resolved).

**Platform** – access token (in memory) + rotating refresh token (HttpOnly cookie), single-flight Axios refresh interceptor, role-based authorization on every endpoint, Socket.IO live updates with reconnect resync, skeleton / empty / error states, toasts, responsive layouts (sidebar → drawer), keyboard-accessible dialogs.

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 18, TypeScript, Vite, Tailwind CSS 3, React Router 6, Context API, Axios, React Hook Form + Zod, Socket.IO Client, Lucide, react-hot-toast |
| Server | Node 18+, Express 4, TypeScript, Mongoose 8, express-validator, bcrypt, jsonwebtoken, cookie-parser, helmet, cors, express-rate-limit, Socket.IO |

## Prerequisites

* Node.js **18.18+** (22 recommended) and npm
* MongoDB 6+ running locally, **or** a free MongoDB Atlas cluster

## Setup

```bash
# 1. install dependencies for both apps
npm run install:all        # or: (cd server && npm i) && (cd client && npm i)

# 2. server environment
cp server/.env.example server/.env
#   edit server/.env – set MONGODB_URI and generate two DIFFERENT secrets:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3. client environment
cp client/.env.example client/.env

# 4. create the administrator (idempotent – safe to re-run)
npm run seed:admin         # uses ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD from server/.env

# 5. run (two terminals)
npm run dev:server         # http://localhost:4000
npm run dev:client         # http://localhost:5173
```

The server refuses to start if a secret is missing, shorter than 32 characters, still a placeholder, or if both secrets are identical.

### MongoDB configuration
* Local: `MONGODB_URI=mongodb://127.0.0.1:27017/support_tickets`
* Atlas: paste the `mongodb+srv://…` string and allow your IP in Atlas *Network Access*.
Indexes (creator / status / priority / dates, TTL on refresh sessions) are created automatically on first start.

### Demo credentials
None are shipped. The admin account is whatever you put in `ADMIN_*` before running the seed; regular users self-register (always role `user`).

### Production build
```bash
npm run build
NODE_ENV=production node server/dist/server.js   # set COOKIE_SECURE / COOKIE_SAMESITE / TRUST_PROXY as needed
```
Serve `client/dist` from any static host and set `CLIENT_URL` on the API to that origin. If the SPA and API are on different *sites*, set `COOKIE_SAMESITE=none` (forces `Secure`, requires HTTPS).

## API overview

All responses: `{ success, message?, data }` or `{ success:false, code, message, errors?[{field,message}] }`.

| Method & path | Access | Notes |
|---|---|---|
| POST `/api/auth/register` | public | always creates role `user`; `role` in the body is ignored |
| POST `/api/auth/login` | public | returns `accessToken`; sets refresh cookie (`remember` → persistent) |
| POST `/api/auth/refresh` | cookie | rotates refresh token, returns new access token |
| POST `/api/auth/logout` | cookie | revokes session, clears cookie |
| GET `/api/auth/me` | auth | current user |
| POST `/api/tickets` | user | creator + `Open` status set server-side |
| GET `/api/tickets/my` | user | `search,status,priority,sortBy,order,page,limit` |
| GET `/api/tickets/:id` | owner or admin | others get 404 |
| PATCH `/api/tickets/:id` | owner, status Open | 409 otherwise |
| DELETE `/api/tickets/:id` | owner, status Open | 409 otherwise |
| GET `/api/admin/tickets` | admin | same query params, includes creator |
| PATCH `/api/admin/tickets/:id/status` | admin | `{ status }` |
| GET `/api/dashboard/stats` | auth | scope derived from role (own tickets vs all) |

Socket.IO events (server → client): `ticket:created`, `ticket:updated`, `ticket:deleted`, `ticket:statusChanged`, `notification:new`. Sockets authenticate with the access token; rooms (`user:<id>`, `admins`) are assigned by the server. Events carry minimal data (no description / e-mail) and are emitted only after the database write succeeds. Clients refetch via REST, so sockets never bypass REST authorization.

## Security notes
* bcrypt (12 rounds); login timing equalised; generic "Invalid email or password."
* Refresh tokens: HttpOnly, SameSite=Strict (default), path-scoped to `/api/auth`, rotated on every use, tracked server-side by token id (`jti`; the token itself is never stored), reuse of an old token revokes all of the user's sessions (10 s grace for two tabs refreshing at once).
* CSRF: SameSite cookie + required `X-Requested-With` header (forces a CORS preflight against the strict allowlist) + `Origin` check on `/refresh` and `/logout`.
* express-validator on every body / query / param; allowlisted sort fields; non-string query values ignored (no operator injection); title search is a regex-escaped literal.
* Ownership and `Open` status are part of the atomic Mongo filter for edit/delete. The role is re-read from the database on every request.
* helmet, CORS allowlist, 10 kb body limit, rate limits (login, register, refresh, global).

## Project structure
```
server/src  config · models · middleware · validators · services · controllers · routes · sockets · seed · utils
client/src  api · context · hooks · layouts · routes · schemas · components/{ui,tickets,common} · pages/{auth,user,admin,shared}
```

## Known limitations
* **Not executed end-to-end.** The environment this was written in had no network, so dependencies were not installed and the app was never run against MongoDB or built with Vite. Only partial type/syntax checks and unit-style checks of pure helpers were possible. Expect to fix a few small type or runtime issues on first run (`npm run typecheck` in both folders is the first thing to do).
* No automated test suite yet.
* Title search uses a case-insensitive regex (fine for thousands of tickets; use a text/Atlas Search index for much larger data).
* Socket authentication happens at connect time; an already-open socket keeps working until it reconnects after the access token expires.
* "Recent activity" is derived from recently updated tickets; there is no separate audit-log collection. Notifications are transient (not stored).
* Sliding refresh-token lifetime (each refresh extends the session); no absolute maximum session age.
* No password reset / e-mail verification flow (not in the specification).
