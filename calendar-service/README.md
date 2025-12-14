# calendar-service

Spring Boot service that maintains per-room, per-day availability.

## Run

### Local (Gradle)

```bash
cd calendar-service
./gradlew bootRun
```

By default the service listens on `:8081` and expects a MySQL database at:

- `jdbc:mysql://localhost:3306/calendar_service`
- username: `calendar`
- password: `calendar`

Override via environment variables:

- `SERVER_PORT`
- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

### Docker Compose

From the repository root:

```bash
docker compose up --build
```

This starts MySQL (`:3306`) and the calendar service (`:8081`). Flyway migrations run automatically on startup.

## REST contract

All dates are ISO-8601 (`YYYY-MM-DD`).

### `GET /calendar/{hotelId}`

Monthly availability.

Query params:

- `month` (optional, `YYYY-MM`) – defaults to current month (UTC)
- `roomId` (optional) – when provided the response will include an entry for that room even if empty

Response `200`:

```json
{
  "hotelId": 1,
  "month": "2025-12",
  "rooms": [
    {
      "roomId": 101,
      "heldDates": ["2025-12-10"],
      "bookedDates": ["2025-12-11"]
    }
  ]
}
```

### `POST /calendar/block`

Creates a hold or confirms a booking.

Request:

```json
{
  "hotelId": 1,
  "roomId": 101,
  "startDate": "2025-12-10",
  "endDate": "2025-12-12",
  "status": "HELD",
  "referenceId": "hold-123"
}
```

Notes:

- `status` can be `HELD` or `BOOKED`.
- If `referenceId` is omitted, the service generates a UUID.
- The operation is idempotent per `referenceId` and date range. A `HELD -> BOOKED` transition is allowed for the same `referenceId`.

Responses:

- `201 Created` with the created/updated slot
- `409 Conflict` if any date in the range is already blocked by a different `referenceId`

### `POST /calendar/release`

Releases (cancels) an existing hold/booking for a given `referenceId`.

Request:

```json
{
  "hotelId": 1,
  "roomId": 101,
  "startDate": "2025-12-10",
  "endDate": "2025-12-12",
  "referenceId": "hold-123"
}
```

Response `200`:

```json
{ "hotelId": 1, "roomId": 101, "referenceId": "hold-123", "releasedDates": 3 }
```

## PHP backend integration (expected)

The PHP backend should:

1. Fetch availability before offering dates/rooms:

```http
GET /calendar/{hotelId}?roomId={roomId}&month=YYYY-MM
```

2. Hold dates during checkout:

```http
POST /calendar/block
```

3. Confirm the booking after payment/commit by re-posting the same `referenceId` with `status: BOOKED`.

4. Cancel by calling `POST /calendar/release`.

When a request fails (e.g. `409 Conflict`), PHP should surface the failure to the caller and log the body returned by the service (it contains an `error` message).
