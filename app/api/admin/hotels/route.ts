import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  try {
    await requireAdmin();

    const hotels = await prisma.hotel.findMany({
      include: {
        rooms: true,
        _count: {
          select: {
            bookings: true,
            reviews: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ hotels });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message.includes('Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error('Get hotels error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const data = await request.json();
    const { name, description, city, address, phone, email, amenities, photos } = data;

    if (!name || !description || !city || !address) {
      return NextResponse.json(
        { error: 'Name, description, city, and address are required' },
        { status: 400 }
      );
    }

    const hotel = await prisma.hotel.create({
      data: {
        name,
        description,
        city,
        address,
        phone: phone || '',
        email: email || '',
        amenities: JSON.stringify(amenities || []),
        photos: JSON.stringify(photos || []),
      },
    });

    return NextResponse.json({ hotel }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message.includes('Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error('Create hotel error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
