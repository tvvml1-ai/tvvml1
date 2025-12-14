# SBP payment flow demo

This repository contains a small **end-to-end SBP (СБП) payment flow** implemented in a Next.js app:

- **Bookings are created in `HOLD`** and only move to **`CONFIRMED`** after a successful payment webhook.
- A **secure webhook** validates an `x-sbp-signature` (HMAC SHA-256) and updates booking/payment state **idempotently**.
- A small **SBP sandbox checkout** page is included so you can test the full flow locally without an external acquiring provider.

> Persistence is implemented via a small JSON “DB” at `.data/sbp-db.json` (ignored by git).

## Quick start

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000 and book a hotel.

## Payment lifecycle

1. **Create booking + pending payment**
   - UI calls `POST /api/bookings`
   - Backend creates:
     - `booking.status = HOLD`
     - `payment.status = PENDING`
   - Backend returns `paymentUrl` + `qrPayload`.

2. **Customer pays**
   - In this demo, the returned `paymentUrl` points to:
     - `/sbp/pay/[paymentId]`
   - Clicking **Pay** simulates a provider checkout and triggers a signed webhook.

3. **Webhook confirms booking**
   - Provider posts to `POST /api/sbp/webhook` with header `x-sbp-signature`.
   - Backend:
     - validates signature
     - ignores duplicate `eventId` (idempotency)
     - updates:
       - `payment.status = SUCCEEDED | FAILED | EXPIRED`
       - `booking.status = CONFIRMED | CANCELLED`
     - appends a full payment audit trail (`payments.auditTrail`).

4. **Frontend polls payment status**
   - UI polls `GET /api/payments/[paymentId]` until payment is no longer `PENDING`.

5. **Stale payment re-check**
   - Pending payments older than 15 minutes can be expired via:
     - `POST /api/admin/recheck-stale-payments`
     - or `npm run recheck:payments`

## Sandbox configuration

Environment variables:

- `SBP_WEBHOOK_SECRET` – HMAC secret used to sign/verify webhooks.
- `SBP_SANDBOX_BASE_URL` – base URL used in generated sandbox payment links.

## Webhook payload format

Example body:

```json
{
  "eventId": "evt_123",
  "type": "payment.succeeded",
  "paymentId": "<internal-payment-id>",
  "sbpOrderId": "<provider-order-id>",
  "occurredAt": "2025-01-01T00:00:00.000Z"
}
```

Signature header:

- `x-sbp-signature: <hex hmac sha256 of raw body>`

## Tests

```bash
npm test
```

Tests cover:

- booking creation with a pending payment
- webhook processing and idempotency
- stale payment expiration
