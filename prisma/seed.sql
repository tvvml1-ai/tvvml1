-- Admin user (password: admin123)
INSERT OR REPLACE INTO User (id, email, password, name, role, createdAt, updatedAt)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@example.com',
  '$2a$10$QT8r5VyI5Y/jq7w7H7x3.OkKXJj0E0K4P0TL8g1sQ4L1F1S3Q3Q3Q',
  'Admin User',
  'admin',
  datetime('now'),
  datetime('now')
);

-- Test user (password: user123)
INSERT OR REPLACE INTO User (id, email, password, name, role, createdAt, updatedAt)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'user@example.com',
  '$2a$10$QT8r5VyI5Y/jq7w7H7x3.OkKXJj0E0K4P0TL8g1sQ4L1F1S3Q3Q3Q',
  'Test User',
  'user',
  datetime('now'),
  datetime('now')
);

-- Sample Hotel
INSERT OR REPLACE INTO Hotel (id, name, description, city, address, phone, email, amenities, photos, averageRating, totalReviews, createdAt, updatedAt)
VALUES (
  '00000000-0000-0000-0000-000000000011',
  'Grand Plaza Hotel',
  'A luxurious 5-star hotel in the heart of the city with stunning views and world-class amenities.',
  'New York',
  '123 Broadway, New York, NY 10001',
  '+1-555-0100',
  'info@grandplaza.com',
  '["WiFi","Pool","Gym","Spa","Restaurant","Bar","Parking","24/7 Concierge"]',
  '["https://images.unsplash.com/photo-1566073771259-6a8506099945","https://images.unsplash.com/photo-1582719478250-c89cae4dc85b"]',
  0,
  0,
  datetime('now'),
  datetime('now')
);

-- Sample Rooms
INSERT OR REPLACE INTO Room (id, hotelId, name, description, type, pricePerNight, capacity, amenities, photos, availabilityCap, createdAt, updatedAt)
VALUES (
  '00000000-0000-0000-0000-000000000021',
  '00000000-0000-0000-0000-000000000011',
  'Deluxe King Room',
  'Spacious room with a king-size bed, city view, and modern amenities.',
  'Deluxe',
  199.99,
  2,
  '["King Bed","City View","Mini Bar","Coffee Maker","Smart TV","Work Desk"]',
  '["https://images.unsplash.com/photo-1590490360182-c33d57733427"]',
  10,
  datetime('now'),
  datetime('now')
);

INSERT OR REPLACE INTO Room (id, hotelId, name, description, type, pricePerNight, capacity, amenities, photos, availabilityCap, createdAt, updatedAt)
VALUES (
  '00000000-0000-0000-0000-000000000022',
  '00000000-0000-0000-0000-000000000011',
  'Executive Suite',
  'Luxurious suite with separate living area, panoramic views, and premium amenities.',
  'Suite',
  399.99,
  4,
  '["King Bed","Living Room","Balcony","Panoramic View","Premium Bathroom","Kitchenette"]',
  '["https://images.unsplash.com/photo-1591088398332-8a7791972843"]',
  5,
  datetime('now'),
  datetime('now')
);
