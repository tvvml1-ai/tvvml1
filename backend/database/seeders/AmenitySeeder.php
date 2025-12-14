<?php

namespace Database\Seeders;

use App\Models\Amenity;
use Illuminate\Database\Seeder;

class AmenitySeeder extends Seeder
{
    public function run(): void
    {
        $amenities = [
            ['name' => 'Free WiFi', 'icon' => 'wifi', 'description' => 'High-speed internet access'],
            ['name' => 'Swimming Pool', 'icon' => 'pool', 'description' => 'Outdoor/Indoor swimming pool'],
            ['name' => 'Fitness Center', 'icon' => 'fitness', 'description' => '24/7 gym access'],
            ['name' => 'Restaurant', 'icon' => 'restaurant', 'description' => 'On-site dining'],
            ['name' => 'Bar', 'icon' => 'bar', 'description' => 'Cocktail bar'],
            ['name' => 'Spa', 'icon' => 'spa', 'description' => 'Full-service spa'],
            ['name' => 'Parking', 'icon' => 'parking', 'description' => 'Free parking'],
            ['name' => 'Airport Shuttle', 'icon' => 'shuttle', 'description' => 'Airport transportation'],
            ['name' => 'Pet Friendly', 'icon' => 'pets', 'description' => 'Pets allowed'],
            ['name' => 'Air Conditioning', 'icon' => 'ac', 'description' => 'Climate control'],
            ['name' => 'Room Service', 'icon' => 'room-service', 'description' => '24-hour room service'],
            ['name' => 'Concierge', 'icon' => 'concierge', 'description' => 'Guest services'],
        ];

        foreach ($amenities as $amenity) {
            Amenity::create($amenity);
        }
    }
}
