import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const city = searchParams.get('city');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const minRating = searchParams.get('minRating');
    const amenities = searchParams.get('amenities');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search');

    const where: any = {};

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minRating) {
      where.averageRating = { gte: parseFloat(minRating) };
    }

    let hotels = await prisma.hotel.findMany({
      where,
      include: {
        rooms: true,
        _count: {
          select: {
            reviews: true,
          },
        },
      },
      orderBy: {
        averageRating: 'desc',
      },
    });

    if (minPrice || maxPrice) {
      hotels = hotels.filter(hotel => {
        const minRoomPrice = Math.min(...hotel.rooms.map(r => r.pricePerNight));
        if (minPrice && minRoomPrice < parseFloat(minPrice)) return false;
        if (maxPrice && minRoomPrice > parseFloat(maxPrice)) return false;
        return true;
      });
    }

    if (amenities) {
      const amenityList = amenities.split(',').map(a => a.trim().toLowerCase());
      hotels = hotels.filter(hotel => {
        const hotelAmenities = JSON.parse(hotel.amenities).map((a: string) => a.toLowerCase());
        return amenityList.every(amenity => hotelAmenities.includes(amenity));
      });
    }

    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      
      const hotelsWithAvailability = await Promise.all(
        hotels.map(async (hotel) => {
          const availableRooms = await Promise.all(
            hotel.rooms.map(async (room) => {
              const bookings = await prisma.booking.count({
                where: {
                  roomId: room.id,
                  status: { not: 'cancelled' },
                  OR: [
                    {
                      AND: [
                        { checkInDate: { lte: checkInDate } },
                        { checkOutDate: { gt: checkInDate } },
                      ],
                    },
                    {
                      AND: [
                        { checkInDate: { lt: checkOutDate } },
                        { checkOutDate: { gte: checkOutDate } },
                      ],
                    },
                    {
                      AND: [
                        { checkInDate: { gte: checkInDate } },
                        { checkOutDate: { lte: checkOutDate } },
                      ],
                    },
                  ],
                },
              });
              
              return room.availabilityCap - bookings;
            })
          );
          
          const totalAvailable = availableRooms.reduce((sum, count) => sum + count, 0);
          return { ...hotel, availableRooms: totalAvailable };
        })
      );
      
      hotels = hotelsWithAvailability.filter(h => h.availableRooms > 0);
    }

    const total = hotels.length;
    const skip = (page - 1) * limit;
    const paginatedHotels = hotels.slice(skip, skip + limit);

    const hotelsWithParsedData = paginatedHotels.map(hotel => ({
      ...hotel,
      amenities: JSON.parse(hotel.amenities),
      photos: JSON.parse(hotel.photos),
      rooms: hotel.rooms.map(room => ({
        ...room,
        amenities: JSON.parse(room.amenities),
        photos: JSON.parse(room.photos),
      })),
    }));

    return NextResponse.json({
      hotels: hotelsWithParsedData,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Search hotels error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
