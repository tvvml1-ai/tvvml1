CREATE TABLE room_availability (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  hotel_id BIGINT NOT NULL,
  room_id BIGINT NOT NULL,
  availability_date DATE NOT NULL,
  status VARCHAR(16) NOT NULL,
  reference_id VARCHAR(64),
  version BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_room_availability UNIQUE (hotel_id, room_id, availability_date)
);

CREATE INDEX idx_room_availability_hotel_date ON room_availability (hotel_id, availability_date);
CREATE INDEX idx_room_availability_hotel_room_date ON room_availability (hotel_id, room_id, availability_date);

CREATE TABLE booking_slot (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slot_id VARCHAR(64) NOT NULL,
  hotel_id BIGINT NOT NULL,
  room_id BIGINT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(16) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_booking_slot UNIQUE (slot_id)
);
