import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function main() {
  const prisma = new PrismaClient();

  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin',
      },
    });

    console.log('Admin user created:', admin);

    const user = await prisma.user.upsert({
      where: { email: 'user@example.com' },
      update: {},
      create: {
        email: 'user@example.com',
        password: await bcrypt.hash('user123', 10),
        name: 'Test User',
        role: 'user',
      },
    });

    console.log('Test user created:', user);

    const hotel = await prisma.hotel.create({
      data: {
        name: 'Grand Plaza Hotel',
        description: 'A luxurious 5-star hotel in the heart of the city with stunning views and world-class amenities.',
        city: 'New York',
        address: '123 Broadway, New York, NY 10001',
        phone: '+1-555-0100',
        email: 'info@grandplaza.com',
        amenities: JSON.stringify(['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar', 'Parking', '24/7 Concierge']),
        photos: JSON.stringify(['https://images.unsplash.com/photo-1566073771259-6a8506099945', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b']),
        averageRating: 0,
        totalReviews: 0,
      },
    });

    console.log('Hotel created:', hotel);

    const room1 = await prisma.room.create({
      data: {
        hotelId: hotel.id,
        name: 'Deluxe King Room',
        description: 'Spacious room with a king-size bed, city view, and modern amenities.',
        type: 'Deluxe',
        pricePerNight: 199.99,
        capacity: 2,
        amenities: JSON.stringify(['King Bed', 'City View', 'Mini Bar', 'Coffee Maker', 'Smart TV', 'Work Desk']),
        photos: JSON.stringify(['https://images.unsplash.com/photo-1590490360182-c33d57733427']),
        availabilityCap: 10,
      },
    });

    const room2 = await prisma.room.create({
      data: {
        hotelId: hotel.id,
        name: 'Executive Suite',
        description: 'Luxurious suite with separate living area, panoramic views, and premium amenities.',
        type: 'Suite',
        pricePerNight: 399.99,
        capacity: 4,
        amenities: JSON.stringify(['King Bed', 'Living Room', 'Balcony', 'Panoramic View', 'Premium Bathroom', 'Kitchenette']),
        photos: JSON.stringify(['https://images.unsplash.com/photo-1591088398332-8a7791972843']),
        availabilityCap: 5,
      },
    });

    console.log('Rooms created:', room1, room2);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
