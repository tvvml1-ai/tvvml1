<?php

namespace Database\Seeders;

use App\Models\Room;
use App\Models\RoomPhoto;
use App\Models\Hotel;
use Illuminate\Database\Seeder;

class RoomSeeder extends Seeder
{
    public function run(): void
    {
        $hotels = Hotel::all();

        $roomTypes = [
            [
                'room_type' => 'Standard Room',
                'description' => 'Comfortable room with essential amenities for a pleasant stay.',
                'price_multiplier' => 1.0,
                'max_occupancy' => 2,
                'size_sqm' => 25,
            ],
            [
                'room_type' => 'Deluxe Room',
                'description' => 'Spacious room with premium amenities and city views.',
                'price_multiplier' => 1.5,
                'max_occupancy' => 3,
                'size_sqm' => 35,
            ],
            [
                'room_type' => 'Executive Suite',
                'description' => 'Luxurious suite with separate living area and work space.',
                'price_multiplier' => 2.5,
                'max_occupancy' => 4,
                'size_sqm' => 60,
            ],
            [
                'room_type' => 'Presidential Suite',
                'description' => 'The ultimate in luxury with panoramic views and premium services.',
                'price_multiplier' => 4.0,
                'max_occupancy' => 6,
                'size_sqm' => 120,
            ],
        ];

        foreach ($hotels as $hotel) {
            $basePrice = match($hotel->star_rating) {
                5 => 250,
                4 => 150,
                3 => 100,
                default => 80,
            };

            foreach ($roomTypes as $index => $roomType) {
                for ($i = 1; $i <= 3; $i++) {
                    $room = Room::create([
                        'hotel_id' => $hotel->id,
                        'room_number' => (($index + 1) * 100) + $i,
                        'room_type' => $roomType['room_type'],
                        'description' => $roomType['description'],
                        'price_per_night' => $basePrice * $roomType['price_multiplier'],
                        'max_occupancy' => $roomType['max_occupancy'],
                        'size_sqm' => $roomType['size_sqm'],
                        'bed_count' => $roomType['max_occupancy'] > 2 ? 2 : 1,
                        'bed_type' => $roomType['max_occupancy'] > 2 ? 'Queen' : 'King',
                        'has_wifi' => true,
                        'has_tv' => true,
                        'has_ac' => true,
                        'has_balcony' => $index >= 1,
                        'is_available' => true,
                    ]);

                    RoomPhoto::create([
                        'room_id' => $room->id,
                        'photo_url' => "https://placehold.co/800x600/png?text=" . urlencode($roomType['room_type']),
                        'caption' => $roomType['room_type'],
                        'display_order' => 0,
                        'is_primary' => true,
                    ]);
                }
            }
        }
    }
}
