<?php

namespace Tests\Feature;

use App\Models\Hotel;
use App\Models\Amenity;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_hotels(): void
    {
        Amenity::factory()->count(5)->create();
        Hotel::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/hotels');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'data' => [
                        '*' => [
                            'id',
                            'name',
                            'description',
                            'city',
                            'country',
                            'star_rating',
                        ]
                    ]
                ]
            ]);
    }

    public function test_can_show_single_hotel(): void
    {
        $hotel = Hotel::factory()->create();

        $response = $this->getJson("/api/v1/hotels/{$hotel->id}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $hotel->id,
                    'name' => $hotel->name,
                ]
            ]);
    }

    public function test_returns_404_for_nonexistent_hotel(): void
    {
        $response = $this->getJson('/api/v1/hotels/999');

        $response->assertStatus(404)
            ->assertJson([
                'success' => false,
                'message' => 'Hotel not found',
            ]);
    }

    public function test_can_filter_hotels_by_city(): void
    {
        Hotel::factory()->create(['city' => 'New York']);
        Hotel::factory()->create(['city' => 'Los Angeles']);

        $response = $this->getJson('/api/v1/hotels?city=New York');

        $response->assertStatus(200);
        $this->assertGreaterThanOrEqual(1, count($response->json('data.data')));
    }
}
