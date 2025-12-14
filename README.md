# Hotel Booking System

A full-stack hotel booking application with Next.js frontend and Laravel backend.

## Project Structure

```
.
├── backend/          # Laravel API
├── docker/          # Docker configuration
├── app/             # Next.js frontend
└── docker-compose.yml
```

## Backend Setup

The backend is a Laravel application providing REST APIs for the hotel booking system.

### Prerequisites

- Docker and Docker Compose
- Or PHP 8.3+, Composer, and MySQL

### Environment Variables

Copy `.env.example` to `.env` in the backend directory:

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

Required environment variables:
- `DB_HOST`: Database host (default: mysql for Docker)
- `DB_PORT`: Database port (default: 3306)
- `DB_DATABASE`: Database name (default: hotel_booking)
- `DB_USERNAME`: Database username (default: hotel_user)
- `DB_PASSWORD`: Database password

### Running with Docker

1. Start the containers:

```bash
docker-compose up -d
```

This will start:
- Nginx (port 8080)
- PHP-FPM
- MySQL (port 3306)

2. Install dependencies:

```bash
docker-compose exec php-fpm composer install
```

3. Run migrations and seeders:

```bash
docker-compose exec php-fpm php artisan migrate --seed
```

The API will be available at `http://localhost:8080`

### Running Locally (without Docker)

1. Install dependencies:

```bash
cd backend
composer install
```

2. Configure your database in `.env`

3. Run migrations and seeders:

```bash
php artisan migrate --seed
```

4. Start the development server:

```bash
php artisan serve
```

The API will be available at `http://localhost:8000`

### Database Schema

The application includes the following tables:
- `users` - User accounts
- `user_profiles` - Extended user information
- `hotels` - Hotel listings
- `rooms` - Hotel rooms
- `room_photos` - Room images
- `amenities` - Hotel amenities
- `hotel_amenity` - Hotel-Amenity pivot table
- `bookings` - Room reservations
- `reviews` - Hotel reviews
- `payments` - Payment transactions

### API Endpoints

All API endpoints are prefixed with `/api/v1`:

#### Hotels
- `GET /api/v1/hotels` - List all hotels (supports filtering)
  - Query params: `city`, `country`, `min_rating`, `star_rating`, `per_page`
- `GET /api/v1/hotels/{id}` - Get hotel details
- `POST /api/v1/hotels` - Create a hotel
- `PUT /api/v1/hotels/{id}` - Update a hotel
- `DELETE /api/v1/hotels/{id}` - Delete a hotel

#### Rooms
- `GET /api/v1/rooms` - List all rooms (supports filtering)
  - Query params: `hotel_id`, `max_price`, `min_occupancy`, `room_type`, `per_page`
- `GET /api/v1/rooms/{id}` - Get room details
- `POST /api/v1/rooms` - Create a room
- `PUT /api/v1/rooms/{id}` - Update a room
- `DELETE /api/v1/rooms/{id}` - Delete a room

#### Bookings
- `GET /api/v1/bookings` - List all bookings (supports filtering)
  - Query params: `user_id`, `status`, `per_page`
- `GET /api/v1/bookings/{id}` - Get booking details
- `POST /api/v1/bookings` - Create a booking
- `PUT /api/v1/bookings/{id}` - Update a booking
- `DELETE /api/v1/bookings/{id}` - Cancel a booking

#### Reviews
- `GET /api/v1/reviews` - List all reviews (supports filtering)
  - Query params: `hotel_id`, `user_id`, `min_rating`, `per_page`
- `GET /api/v1/reviews/{id}` - Get review details
- `POST /api/v1/reviews` - Create a review
- `PUT /api/v1/reviews/{id}` - Update a review
- `DELETE /api/v1/reviews/{id}` - Delete a review

### API Response Format

All API responses follow a consistent JSON structure:

Success response:
```json
{
  "success": true,
  "data": { ... }
}
```

Error response:
```json
{
  "success": false,
  "message": "Error description"
}
```

### Testing

Run the test suite:

```bash
# With Docker
docker-compose exec php-fpm php artisan test

# Without Docker
cd backend
php artisan test
```

Run specific tests:
```bash
php artisan test --filter HotelApiTest
```

### Demo Data

The seeders create demo data including:
- 5 hotels in different US cities
- 12 different amenities
- Multiple room types for each hotel (Standard, Deluxe, Executive Suite, Presidential Suite)
- Room photos for all rooms
- 1 test user (test@example.com)

## Frontend Setup

This is a [Next.js](https://nextjs.org) project for the hotel booking UI.

### Running the Development Server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Learn More

### Backend (Laravel)
- [Laravel Documentation](https://laravel.com/docs)
- [Laravel API Resources](https://laravel.com/docs/eloquent-resources)

### Frontend (Next.js)
- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)

## License

This project is open-sourced software.
