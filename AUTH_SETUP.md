# IP-SAKTI authentication and dashboards

## Features added
- Email/password signup and login (passwords are salted and hashed with Node scrypt).
- Google sign-in using Google Identity Services; server verifies the ID token audience.
- Separate administrator login at `/admin-login`.
- JWT-protected API endpoints; admin APIs enforce the `admin` role on the server.
- User dashboard at `/dashboard` for that user's conversations, classifications and consultation requests.
- Admin dashboard at `/admin` with counts, recent users, conversations, feedback and escalation requests.
- Feedback submission API: `POST /api/auth/feedback` (Bearer token, JSON `{ "rating": 5, "comment": "...", "page": "chat" }`).

## Required setup
1. Install dependencies: `npm install`.
2. Create a PostgreSQL database (for example, `ipsakti`).
3. Copy `.env.example` to `.env` and set `DATABASE_URL`, a random `JWT_SECRET` (32+ characters), `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (12+ characters). Never share or commit `.env`.
4. If enabling Google sign-in, configure a Google OAuth Web client, add your app origin to Authorized JavaScript origins, and set the same client ID in `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID`.
5. Run `npm run db:push` to create/sync the tables defined in `src/db/schema.ts`. Then run `database/auth-migration.sql` against the same database (it is safe to re-run and adds the auth tables/owner columns where needed).
6. Start the backend with `npm run server` and the frontend with `npm run dev` in separate terminals.
7. Open `/admin-login`; the configured admin account is created/upgraded at backend startup. Admin login uses a dedicated `/api/auth/admin-login` endpoint; public signup cannot assign the admin role. Normal users use `/login` and can switch to signup or Google login.

## Important existing-project integration note
The uploaded project contains Next.js API route files under `src/app/api`, while the current Vite app uses an Express server. Those Next.js route handlers are not automatically executed by Express. This change adds the authentication/history/feedback/admin Express endpoints, but it does not silently claim that every legacy chat/classification/escalation endpoint has been migrated. Existing records with no `user_id` remain unlinked and are not shown as a user's personal history. For accurate future history, the existing chat/classification/escalation write handlers must attach the authenticated user's ID to the inserted rows. Do not make the admin API public or remove its auth middleware.

## Security
- Never commit `.env`.
- Change the development fallback JWT secret by setting `JWT_SECRET` before running the app.
- Use HTTPS in production and keep admin credentials private.
- Admin role is assigned only by the server bootstrap environment account; public signup and Google sign-in always create `user` accounts.
