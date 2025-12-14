# Auth + Profiles (Next.js)

This project includes a minimal auth + profile system implemented with Next.js App Router route handlers.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

- `JWT_SECRET` (recommended): HMAC secret used to sign/verify access JWTs.
- `DB_FILE` (optional): Path to a JSON file used as a tiny persistence layer (users, profiles, refresh tokens). Defaults to `./data/db.json`.

## Security model (high level)

- Access token: JWT (HS256), stored in an **httpOnly** cookie (`access_token`) with a short TTL.
- Refresh token: opaque random token stored in an **httpOnly** cookie (`refresh_token`); only its SHA-256 hash is stored in the DB file.
- Logout revokes the refresh token.

Because cookies are used for auth, requests should be same-origin (or configured with proper CORS). Cookies use `SameSite=Lax` by default.

## Frontend routes

- `/auth/register` – registration form
- `/auth/login` – login form
- `/profile` – protected profile page (redirects to login if unauthenticated)

The UI uses `fetch(..., { credentials: "include" })` so cookies are sent.

## API endpoints

All endpoints are same-origin under `/api/*`.

### Register

`POST /api/auth/register`

```json
{
  "email": "user@example.com",
  "phone": "+1 555 555 5555",
  "password": "password123",
  "confirmPassword": "password123"
}
```

Creates a user (role: `guest`) and sets auth cookies.

### Login

`POST /api/auth/login`

```json
{ "identifier": "user@example.com", "password": "password123" }
```

Sets auth cookies.

### Get current user

`GET /api/auth/me`

Returns the current user + profile. Requires `access_token` cookie.

### Refresh

`POST /api/auth/refresh`

Rotates refresh token and issues a new access token. Requires `refresh_token` cookie.

### Logout

`POST /api/auth/logout`

Revokes the refresh token (if present) and clears cookies.

### Profile (current user)

- `GET /api/profile`
- `PUT /api/profile`

Example update payload:

```json
{
  "firstName": "Ada",
  "lastName": "Lovelace",
  "contactEmail": "ada@example.com",
  "contactPhone": "+44 20 0000 0000",
  "preferences": { "newsletter": true },
  "passportNumber": "123456789",
  "passportCountry": "GB",
  "passportExpiry": "2030-01-01"
}
```

### Password reset

- `POST /api/auth/password-reset-request` – accepts `{ "email": "..." }`
- `POST /api/auth/password-reset-confirm` – accepts `{ "token": "...", "newPassword": "..." }`

In non-production mode, the request endpoint returns the reset token in the JSON response to simplify local testing.

## Tests

```bash
npm test
```

Tests are implemented with Node's built-in test runner and cover the core auth/profile flows.
