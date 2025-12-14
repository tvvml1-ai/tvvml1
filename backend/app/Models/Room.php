<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    protected $fillable = [
        'hotel_id',
        'room_number',
        'room_type',
        'description',
        'price_per_night',
        'max_occupancy',
        'size_sqm',
        'bed_count',
        'bed_type',
        'has_wifi',
        'has_tv',
        'has_ac',
        'has_balcony',
        'is_available',
    ];

    protected $casts = [
        'price_per_night' => 'decimal:2',
        'has_wifi' => 'boolean',
        'has_tv' => 'boolean',
        'has_ac' => 'boolean',
        'has_balcony' => 'boolean',
        'is_available' => 'boolean',
    ];

    public function hotel()
    {
        return $this->belongsTo(Hotel::class);
    }

    public function photos()
    {
        return $this->hasMany(RoomPhoto::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
