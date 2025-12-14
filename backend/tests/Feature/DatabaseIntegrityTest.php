<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseIntegrityTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_required_tables_exist(): void
    {
        $tables = [
            'users',
            'user_profiles',
            'hotels',
            'rooms',
            'room_photos',
            'amenities',
            'hotel_amenity',
            'bookings',
            'reviews',
            'payments',
        ];

        foreach ($tables as $table) {
            $this->assertTrue(
                Schema::hasTable($table),
                "Table {$table} does not exist"
            );
        }
    }

    public function test_hotels_table_has_required_columns(): void
    {
        $columns = [
            'id',
            'name',
            'description',
            'address',
            'city',
            'country',
            'postal_code',
            'star_rating',
            'is_active',
            'created_at',
            'updated_at',
        ];

        foreach ($columns as $column) {
            $this->assertTrue(
                Schema::hasColumn('hotels', $column),
                "Column {$column} does not exist in hotels table"
            );
        }
    }

    public function test_bookings_table_has_required_columns(): void
    {
        $columns = [
            'id',
            'user_id',
            'room_id',
            'booking_reference',
            'check_in_date',
            'check_out_date',
            'number_of_guests',
            'total_price',
            'status',
            'created_at',
            'updated_at',
        ];

        foreach ($columns as $column) {
            $this->assertTrue(
                Schema::hasColumn('bookings', $column),
                "Column {$column} does not exist in bookings table"
            );
        }
    }
}
