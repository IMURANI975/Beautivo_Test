# Beautivo

Marketplace platform connecting customers with individual salon and beauty professionals.

**Demo accounts**

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@beautivo.local` | `AdminPass123!` |
| Worker | `amina.diallo@beautivo.local` | `Beautivo123!` |

All seeded professionals (`server/scripts/seedProfessionals.js`) share the worker password above.

## Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | React 19, Vite 8, React Router 7, Axios, Tailwind CSS 4 |
| Backend | Node.js 20+, Express 4 (ESM) |
| Database | MySQL 8 |
| Auth | JWT access tokens + rotating refresh tokens (httpOnly cookie) |
| Lint | ESLint (client + server) |

## Project Structure

```
Beautivo_web/
├── client/          # React frontend
│   └── public/images/  # Optimised CC0 photography (see images/CREDITS.md)
├── server/          # Express API
│   ├── db/          # SQL migrations + migration runner
│   └── src/         # routes → controllers → services → repositories
└── package.json     # Root scripts
```

The backend follows a layered architecture: `routes` (HTTP) → `controllers`
(request/response) → `services` (business logic) → `repositories` (SQL) with
`config`, `middleware`, `validators`, and `utils` alongside them.

## Prerequisites

- Node.js 20+
- MySQL 8 — either via **XAMPP** or **Docker** (`docker compose up -d mysql`)

## Quick Start

### 1. Install dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### 2. Environment files

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Start MySQL

**Option A — XAMPP:** open the XAMPP Control Panel and start the MySQL service.

**Option B — Docker:** `docker compose up -d mysql`

### 4. Update database credentials

Make sure `server/.env` matches your MySQL username, password, host, and port.
For transactional email, configure `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and
optionally `BREVO_SENDER_NAME` in `server/.env`. The sender address must be
verified in Brevo. Keep the API key in the server's environment or secret
manager, and never commit it. The API server uses Brevo HTTPS API for account
verification, booking confirmations, and appointment reminders. Appointment
reminder jobs are stored in MySQL and processed by the API server's background
scheduler. Run `npm run test:email --prefix server` to send a delivery test to
the configured sender mailbox.
The worker location picker uses OpenStreetMap tiles and explicit location
searches through the server-side Nominatim provider. No map API key or billing
configuration is required. Search requests are serialized to respect the
public Nominatim rate limit per API-server process. Deployments with multiple
instances should use a shared limiter or another geocoding provider.

The default `.env.example` expects a `beautivo` database and a `beautivo_user`
account. With XAMPP you can create them with:

```sql
CREATE DATABASE IF NOT EXISTS beautivo;
CREATE USER IF NOT EXISTS 'beautivo_user'@'localhost' IDENTIFIED BY 'beautivo_pass';
GRANT ALL PRIVILEGES ON beautivo.* TO 'beautivo_user'@'localhost';
FLUSH PRIVILEGES;
```

### 5. Run migrations

```bash
npm run migrate:server
```

### 6. Run development servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/v1/health

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run client + server concurrently |
| `npm run dev:client` | Frontend only |
| `npm run dev:server` | Backend only |
| `npm run build` | Build frontend for production |
| `npm run start` | Start the API server (production) |
| `npm run migrate:server` | Apply database migrations |
| `npm test` | Run the client and server unit tests (`node --test`) |
| `npm run lint` | Lint client and server |

## API Endpoints

All routes are prefixed with `/api/v1`.

| Group | Base path | Notes |
|-------|-----------|-------|
| Health | `/health` | Public readiness check (503 if DB down) |
| Auth | `/auth` | `register`, `login`, `refresh`, `logout`, `me` (current user) |
| Workers | `/workers` | Public search + `/public/:id`, `/:id/location` and `/:id/location/area-map`; worker profile at `/me` and location management, search and reverse geocoding at `/me/location` |
| Categories | `/categories` | Public list/detail |
| Services | `/services` | Public catalog; worker service management at `/me` |
| Availability | `/availability` | Worker working hours, breaks, time off |
| Bookings | `/bookings` | Customer/worker booking flows and status transitions; `/customer/history` and `/worker/history` return paginated histories |
| Addresses | `/addresses` | Customer addresses |
| Payments | `/payments` | Payment initiation/confirmation |
| Reviews | `/reviews` | Public worker reviews (`/worker/:id`) and photos (`/photos/:photoId`); customers can review completed bookings and list their own |
| Favourites | `/favorites` | Customer-only saved professionals; `GET /ids`, `POST /:workerProfileId`, and `DELETE /:workerProfileId` |
| Dashboard | `/dashboard` | Role-specific summaries (customer/worker/admin) |
| Notifications | `/notifications` | User notifications; `PATCH /:id/read` and `PATCH /read-all` |
| Admin | `/admin` | Admin-only user search, filters, and account status management; `/admin/bookings` returns paginated booking details |
| Newsletter | `/newsletter` | `POST /newsletter/subscribe` — footer signup |

## Development Status

The core marketplace flows are implemented end-to-end: customers discover and
book professionals, workers onboard and manage their services and availability,
and both sides can move a booking through its lifecycle. Remaining work is
listed below.

- [x] Project architecture and configuration
- [x] Database schema (migrations `001`–`008`)
- [x] Authentication and authorization (JWT + refresh rotation)
- [x] Database/migration reconciliation (schema baseline tracked)
- [x] Async error handling (errors return JSON instead of hanging)
- [x] Marketing site: enhanced footer, newsletter signup, static pages, photography
- [x] Discovery: search by query/city/category with pagination
- [x] Booking flow: professional detail, service picker, salon/home visit, address capture
- [x] Worker onboarding: create/edit profile, services and working hours
- [x] Worker workplace location management with OpenStreetMap and public visibility controls
- [x] Booking lifecycle: worker confirm/reject/complete, customer cancel, mock payment
- [x] Appointment confirmations and persistent 24-hour/1-hour email and in-app reminders
- [x] Reviews: customers rate completed bookings, add photos, and see public reviews/ratings
- [x] Customer favourite professionals with profile hearts and dashboard list
- [x] Auth-aware navigation, session revalidation and 401 refresh-and-retry
- [x] Role dashboards with real booking, revenue and review summaries
- [x] Admin dashboard and user account management
- [x] Notifications center with read/unread actions
- [x] Client and server unit tests (`npm test`) and lint/build checks
- [ ] Real payment provider integration (current flow is a mock auto-complete)
- [ ] Portfolio galleries

> **Notes**
> - `npm run migrate:server` applies `001`–`009` and records them in
>   `schema_migrations`. Keep new schema changes in numbered migration files.
> - Migration `009_appointments_reviews_favorites.sql` adds the notification
>   outbox and deduplication key, plus persistent review-photo storage.
> - The scheduler retries email failures and excludes reminders for cancelled,
>   rejected, or completed appointments.
> - Migration `008_worker_locations.sql` adds one optional primary location per
>   worker profile. Home-service locations store only a public-facing service
>   area, never a residential address or coordinates.
> - Worker location search uses the public Nominatim service through
>   worker-authenticated endpoints. Public home-service profiles show their
>   service-area map without a residential map pin; only the public area is
>   geocoded, and the temporary map center is cached in memory.
> - Migration `006_email_verification.sql` marks existing users as verified
>   and creates the OTP storage table. New registrations must verify their
>   email before receiving an authenticated session.
> - Migration `007_currency_rwf.sql` converts existing USD prices and payments
>   to RWF at 1 USD = 1,400 RWF. The application stores and displays prices in RWF.
> - The database was previously created from an older, drifted schema; it has
>   been rebuilt from the migrations to match the code.
> - Seed demo data with `npm run seed --prefix server` (12 professionals, 3
>   categories). All seeded workers use the `Beautivo123!` password.
> - `npm test` runs the client and server tests with Node's built-in test
>   runner; no additional test framework is required.

## API Response Format

```json
{
  "success": true,
  "data": { }
}
```

Errors:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```
