<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained()->onDelete('cascade');
            $table->string('room_number')->nullable();
            $table->string('room_type');
            $table->text('description');
            $table->decimal('price_per_night', 10, 2);
            $table->integer('max_occupancy');
            $table->integer('size_sqm')->nullable();
            $table->integer('bed_count')->default(1);
            $table->string('bed_type')->nullable();
            $table->boolean('has_wifi')->default(true);
            $table->boolean('has_tv')->default(true);
            $table->boolean('has_ac')->default(true);
            $table->boolean('has_balcony')->default(false);
            $table->boolean('is_available')->default(true);
            $table->timestamps();
            
            $table->index('hotel_id');
            $table->index(['hotel_id', 'is_available']);
            $table->index('price_per_night');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
