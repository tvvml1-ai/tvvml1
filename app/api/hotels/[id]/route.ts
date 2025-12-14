import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    const hotel = await prisma.hotel.findUnique({
      where: { id },
      include: {
        rooms: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!hotel) {
      return NextResponse.json({ error: 'Hotel not found' }, { status: 404 });
    }

    let roomsWithAvailability = hotel.rooms;

    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      roomsWithAvailability = await Promise.all(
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

          return {
            ...room,
            availableCount: room.availabilityCap - bookings,
          };
        })
      );
    }

    const hotelWithParsedData = {
      ...hotel,
      amenities: JSON.parse(hotel.amenities),
      photos: JSON.parse(hotel.photos),
      rooms: roomsWithAvailability.map(room => ({
        ...room,
        amenities: JSON.parse(room.amenities),
        photos: JSON.parse(room.photos),
      })),
    };

    return NextResponse.json({ hotel: hotelWithParsedData });
  } catch (error) {
    console.error('Get hotel error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
