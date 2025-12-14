<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $query = Room::with(['hotel', 'photos']);

        if ($request->has('hotel_id')) {
            $query->where('hotel_id', $request->hotel_id);
        }

        if ($request->has('max_price')) {
            $query->where('price_per_night', '<=', $request->max_price);
        }

        if ($request->has('min_occupancy')) {
            $query->where('max_occupancy', '>=', $request->min_occupancy);
        }

        if ($request->has('room_type')) {
            $query->where('room_type', 'like', '%' . $request->room_type . '%');
        }

        $query->where('is_available', true);

        $rooms = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $rooms,
        ]);
    }

    public function show($id)
    {
        $room = Room::with(['hotel', 'photos'])->find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Room not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $room,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'hotel_id' => 'required|exists:hotels,id',
            'room_type' => 'required|string|max:255',
            'description' => 'required|string',
            'price_per_night' => 'required|numeric|min:0',
            'max_occupancy' => 'required|integer|min:1',
        ]);

        $room = Room::create($validated);

        return response()->json([
            'success' => true,
            'data' => $room,
            'message' => 'Room created successfully',
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $room = Room::find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Room not found',
            ], 404);
        }

        $validated = $request->validate([
            'room_type' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'price_per_night' => 'sometimes|numeric|min:0',
            'max_occupancy' => 'sometimes|integer|min:1',
            'is_available' => 'sometimes|boolean',
        ]);

        $room->update($validated);

        return response()->json([
            'success' => true,
            'data' => $room,
            'message' => 'Room updated successfully',
        ]);
    }

    public function destroy($id)
    {
        $room = Room::find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Room not found',
            ], 404);
        }

        $room->delete();

        return response()->json([
            'success' => true,
            'message' => 'Room deleted successfully',
        ]);
    }
}
