# Dummy Bank

A small banking web app built for the AEON Web Engineer assessment. It covers a
multi-step secure login, role-based access, an idle timeout, and a transactions
dashboard.

## Running it

```
npm install
npm run dev
```

This starts the app (http://localhost:5173) and the mock API
(http://localhost:5174) together. Sign in with one of the demo accounts:

| Email | Password | MFA code |
| --- | --- | --- |
| maker@dummybank.com | password123 | 473829 |
| viewer@dummybank.com | password123 | 473829 |

The secure word and MFA code are shown on screen too, so you don't have to keep
these handy.

Other scripts: `npm test`, `npm run lint`, `npm run build`.

## What it does

Login is three steps: email, then a secure word + password, then a 6-digit code.
The password is hashed in the browser before it's sent, the secure word expires
after 60 seconds, and three wrong MFA codes lock the account.

Once you're in, the routes are guarded. A viewer can't open the Transactions page
(they get redirected to the overview), and if you go idle you get a warning and
then get signed out.

The dashboard has an overview with a couple of charts, and a transactions page
with search and income/spending filters.

The backend is a small Express server that keeps everything in memory. I didn't
add a database — it wasn't worth it for a mock, and the parts that actually matter
(rate limiting, lockout, secure-word expiry) are easier to follow this way.

## About the password hashing

Hashing the password in the browser isn't a substitute for TLS or proper
server-side hashing. The brief asked for it, so it's there, but I bound the hash
to the current secure word so a captured request can't be replayed after the word
changes. A real system would still send the password over TLS and hash it with
argon2/bcrypt on the server.

## Tests

`npm test` runs the suite — Vitest and Testing Library for the front end, Supertest
for the API. It covers the login logic, the role-based redirects, the idle timers,
and the API validation, rate limiting and lockout.

## A few decisions worth noting

- The brief says "email" but the mockups show "username". I went with email since
  that's what the written spec asked for.
- Idle timeout: a warning shows at 10 seconds and you're signed out at 30.
- The design came with two colour themes (the PB/BB toggle), so I did the theming
  with CSS variables instead of duplicating components.

## Stack

React + TypeScript, Vite, React Router, Redux Toolkit, Tailwind, Recharts, and
Express for the mock API.
