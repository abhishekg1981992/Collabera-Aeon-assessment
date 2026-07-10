# Dummy Bank — Secure Banking Web App

A responsive banking application featuring a three-step secure login (anti-phishing
secure word, client-side password hashing, MFA), role-based access control, an idle-session
policy, and a transactions dashboard. Built with React, TypeScript and a mock Express API.

![Login](docs/screenshots/login-desktop.png)

| Overview (navy theme) | Overview (magenta theme) |
| --- | --- |
| ![Dashboard BB](docs/screenshots/dashboard-bb.png) | ![Dashboard PB](docs/screenshots/dashboard-pb.png) |

| Transactions | Mobile login |
| --- | --- |
| ![Transactions](docs/screenshots/transactions.png) | ![Mobile](docs/screenshots/login-mobile.png) |

---

## Quick start

```bash
npm install
npm run dev
```

This starts both processes with one command:

- Web app (Vite) → http://localhost:5173
- Mock API (Express) → http://localhost:5174 (proxied under `/api`)

Open http://localhost:5173 and sign in with a demo account below.

### Demo credentials

| Email | Password | MFA code | Role |
| --- | --- | --- | --- |
| `maker@dummybank.com` | `password123` | `473829` | maker (full access) |
| `viewer@dummybank.com` | `password123` | `473829` | viewer (no Transactions) |

The secure word and MFA code are surfaced on-screen as demo hints.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run web + mock API together |
| `npm run build` | Type-check and build for production |
| `npm run test` | Run the unit/integration test suite |
| `npm run test:coverage` | Run tests with a coverage report |
| `npm run lint` | Lint the codebase |
| `npm run typecheck` | Type-check without emitting |

---

## Architecture

```
client (Vite SPA, :5173)  ──/api proxy──►  server (Express mock, :5174)
  React Router (guards)                      secure word issue + expiry
  Redux Toolkit (auth, theme)                login validation
  Tailwind + CSS variables                   MFA verify + lockout
                                             rate limiting
                                             transaction history (bearer auth)
```

The app is a single-page application talking to a separate mock API. This mirrors a
production banking setup: the client never trusts itself — all validation, expiry, rate
limiting and lockout live server-side, and the frontend route guards are a UX layer on top
of an API that independently enforces authentication.

```
src/
  components/   ui primitives, layout shell, session modal, transaction row
  pages/        login (3 steps), dashboard (overview, transactions)
  routes/       router + RequireAuth / RequireRole guards + idle layout
  store/        Redux Toolkit slices (auth state machine, theme)
  hooks/        useCountdown, useIdleSession, useTransactions
  lib/          api client, Web Crypto hashing, transaction helpers
  styles/       design tokens (CSS custom properties, per brand)
server/
  routes/       auth + transactions endpoints
  middleware/   rate limiting, bearer auth
  store/        in-memory session store (injectable clock for tests)
```

---

## How each challenge is addressed

### 1. Secure login flow
- **Step 1 — email** → `POST /api/getSecureWord`. The word is issued with a 60s expiry and a
  10s-per-email rate limit ([`server/routes/auth.ts`](server/routes/auth.ts)).
- **Step 2 — secure word + password.** The word is shown with a live 60s countdown
  ([`useCountdown`](src/hooks/useCountdown.ts)); on expiry the password submit is disabled and
  the user is returned to step 1. The password is **hashed client-side** with the Web Crypto API
  before submission ([`lib/crypto.ts`](src/lib/crypto.ts)) — see the security note below.
- **Step 3 — MFA.** Six auto-advancing digit boxes (backspace + paste supported)
  ([`MfaDigitInput`](src/components/ui/MfaDigitInput.tsx)). `POST /api/verifyMfa` locks the
  account after 3 failed attempts. On success a session token is stored and the user is routed
  to the dashboard.

### 2. Route guard & role control
- [`RequireAuth`](src/routes/RequireAuth.tsx) redirects unauthenticated users to `/login`
  and returns them to their original destination after signing in.
- [`RequireRole`](src/routes/RequireRole.tsx) redirects a **viewer** away from Transactions to
  Overview. The Transactions nav item is also hidden for viewers, and the API rejects the
  request without a valid token — three layers, defence in depth.
- **Idle session** ([`useIdleSession`](src/hooks/useIdleSession.ts)): a warning modal appears
  after 10s of inactivity and the user is signed out at the 30s mark (a 20s countdown in the
  modal) unless they respond.

### 3. Transaction dashboard
- Overview with a balance hero card, two charts (Recharts), and a recent-transactions preview.
- Transactions page ([`TransactionsPage`](src/pages/dashboard/TransactionsPage.tsx)) fetches
  `GET /api/transaction-history` and renders a responsive, semantic table with search,
  Income/Spending filters, and loading / error (with retry) / empty states.

### 4. Unit testing
- Vitest + React Testing Library + Supertest. Coverage: **~91% of lines** across the store,
  lib, hooks and server.
- Covers: password hashing, the auth state machine, login-step behaviour, role-based redirects,
  the idle timers (fake timers), the transactions page states, and the mock API (rate limiting,
  secure-word expiry, MFA lockout, auth boundary).

---

## Security notes

- **Client-side hashing is not a replacement for TLS or server-side hashing.** It is
  implemented per the brief. To make it meaningful, the digest is bound to the active secure
  word — `SHA-256(password + ":" + secureWord)` — so a captured hash cannot be replayed once the
  word rotates or expires. In production the password would still travel over TLS and be hashed
  server-side with argon2/bcrypt.
- **Token storage.** The session token is kept in memory and `sessionStorage` (cleared when the
  tab closes), not `localStorage`. In production this would be an httpOnly, Secure cookie.
- **Opaque, revocable token.** The API issues a random session token backed by a server-side
  store rather than a JWT, so sign-out, idle-logout and MFA lockout revoke access instantly —
  the properties this brief needs. A JWT would suit a multi-service topology where stateless
  verification across services matters more than instant revocation.
- **Staged authentication.** `POST /api/login` returns only an `mfaSessionId`, never the session
  token — a half-authenticated user holds no credential that any protected endpoint accepts.

### What production would add
httpOnly Secure cookies · argon2 server-side hashing · Redis-backed rate-limit/lockout counters ·
real TOTP/SMS MFA · refresh-token rotation · CSP and security headers · audit logging.

---

## Decisions & assumptions

| Ambiguity | Decision |
| --- | --- |
| Brief says *email*; design mock shows *username* | Used **email** (the written brief is authoritative) with the mock's visual treatment |
| Idle "warn 10s / logout 30s if no response" | Warn at 10s idle; sign out at **30s total** since last activity (20s modal countdown) |
| Brief says *table*; mock shows a list | Semantic `<table>` styled as the mock's card list (accessible + on-design) |
| MFA delivery (nothing real to send) | Fixed demo code `473829`, shown as an on-screen hint |
| Account lock duration | Locked for the server-session lifetime; restarting the API clears it |
| PB/BB toggle (in every mock, not in the brief) | Implemented as a brand theme switch via CSS custom properties |
| Persistence | In-memory on the server; no database (keeps setup to one command) |

---

## Tech stack

React 19 · TypeScript (strict) · Vite · React Router · Redux Toolkit · Tailwind CSS ·
Recharts · Express · Vitest · React Testing Library · Supertest
