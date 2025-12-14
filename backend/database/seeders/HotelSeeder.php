<?php

namespace Database\Seeders;

use App\Models\Hotel;
use App\Models\Amenity;
use Illuminate\Database\Seeder;

class HotelSeeder extends Seeder
{
    public function run(): void
    {
        $hotels = [
            [
                'name' => 'Grand Plaza Hotel',
                'description' => 'Luxury 5-star hotel in the heart of the city with stunning views and world-class amenities.',
                'address' => '123 Main Street',
                'city' => 'New York',
                'state' => 'NY',
                'country' => 'USA',
                'postal_code' => '10001',
                'latitude' => 40.7589,
                'longitude' => -73.9851,
                'star_rating' => 5,
                'phone' => '+1-212-555-0100',
                'email' => 'info@grandplaza.com',
                'website' => 'https://grandplaza.com',
                'average_rating' => 4.7,
                'total_reviews' => 328,
                'is_active' => true,
                'amenities' => [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]
            ],
            [
                'name' => 'Seaside Resort & Spa',
                'description' => 'Beachfront resort offering spectacular ocean views and relaxing spa treatments.',
                'address' => '456 Ocean Drive',
                'city' => 'Miami',
                'state' => 'FL',
                'country' => 'USA',
                'postal_code' => '33139',
                'latitude' => 25.7617,
                'longitude' => -80.1918,
                'star_rating' => 4,
                'phone' => '+1-305-555-0200',
                'email' => 'reservations@seasideresort.com',
                'website' => 'https://seasideresort.com',
                'average_rating' => 4.5,
                'total_reviews' => 256,
                'is_active' => true,
                'amenities' => [1, 2, 3, 4, 5, 6, 7, 10, 11]
            ],
            [
                'name' => 'Mountain View Lodge',
                'description' => 'Cozy mountain retreat perfect for nature lovers and adventure seekers.',
                'address' => '789 Mountain Road',
                'city' => 'Aspen',
                'state' => 'CO',
                'country' => 'USA',
                'postal_code' => '81611',
                'latitude' => 39.1911,
                'longitude' => -106.8175,
                'star_rating' => 4,
                'phone' => '+1-970-555-0300',
                'email' => 'info@mountainviewlodge.com',
                'website' => 'https://mountainviewlodge.com',
                'average_rating' => 4.6,
                'total_reviews' => 189,
                'is_active' => true,
                'amenities' => [1, 3, 4, 7, 9, 10, 11]
            ],
            [
                'name' => 'Downtown Business Hotel',
                'description' => 'Modern hotel catering to business travelers with excellent conference facilities.',
                'address' => '321 Business Blvd',
                'city' => 'Chicago',
                'state' => 'IL',
                'country' => 'USA',
                'postal_code' => '60601',
                'latitude' => 41.8781,
                'longitude' => -87.6298,
                'star_rating' => 3,
                'phone' => '+1-312-555-0400',
                'email' => 'reservations@downtownbusiness.com',
                'website' => 'https://downtownbusiness.com',
                'average_rating' => 4.2,
                'total_reviews' => 412,
                'is_active' => true,
                'amenities' => [1, 3, 4, 7, 10, 11, 12]
            ],
            [
                'name' => 'Historic Inn & Suites',
                'description' => 'Charming historic property with modern comforts and old-world elegance.',
                'address' => '555 Heritage Lane',
                'city' => 'Boston',
                'state' => 'MA',
                'country' => 'USA',
                'postal_code' => '02101',
                'latitude' => 42.3601,
                'longitude' => -71.0589,
                'star_rating' => 4,
                'phone' => '+1-617-555-0500',
                'email' => 'stay@historicinn.com',
                'website' => 'https://historicinn.com',
                'average_rating' => 4.4,
                'total_reviews' => 276,
                'is_active' => true,
                'amenities' => [1, 4, 5, 7, 10, 11, 12]
            ],
        ];

        foreach ($hotels as $hotelData) {
            $amenityIds = $hotelData['amenities'];
            unset($hotelData['amenities']);
            
            $hotel = Hotel::create($hotelData);
            $hotel->amenities()->attach($amenityIds);
        }
    }
}
