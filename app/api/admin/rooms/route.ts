import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const searchParams = request.nextUrl.searchParams;
    const hotelId = searchParams.get('hotelId');

    const rooms = await prisma.room.findMany({
      where: hotelId ? { hotelId } : undefined,
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            city: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ rooms });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message.includes('Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error('Get rooms error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const data = await request.json();
    const { hotelId, name, description, type, pricePerNight, capacity, amenities, photos, availabilityCap } = data;

    if (!hotelId || !name || !description || !type || pricePerNight === undefined || capacity === undefined || availabilityCap === undefined) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    const room = await prisma.room.create({
      data: {
        hotelId,
        name,
        description,
        type,
        pricePerNight: parseFloat(pricePerNight),
        capacity: parseInt(capacity),
        amenities: JSON.stringify(amenities || []),
        photos: JSON.stringify(photos || []),
        availabilityCap: parseInt(availabilityCap),
      },
    });

    return NextResponse.json({ room }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message.includes('Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error('Create room error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
