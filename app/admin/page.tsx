'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [hotelsRes, bookingsRes] = await Promise.all([
          fetch('/api/admin/hotels'),
          fetch('/api/admin/bookings?limit=5'),
        ]);

        const hotelsData = await hotelsRes.json();
        const bookingsData = await bookingsRes.json();

        setStats({
          totalHotels: hotelsData.hotels?.length || 0,
          totalRooms: hotelsData.hotels?.reduce((sum: number, h: any) => sum + (h.rooms?.length || 0), 0) || 0,
          recentBookings: bookingsData.bookings || [],
        });
      } catch (error) {
        console.error('Failed to load stats:', error);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Hotels</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats?.totalHotels || 0}</p>
          <Link href="/admin/hotels" className="mt-2 text-sm text-blue-600 hover:text-blue-800">
            View all hotels →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Rooms</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats?.totalRooms || 0}</p>
          <Link href="/admin/rooms" className="mt-2 text-sm text-blue-600 hover:text-blue-800">
            View all rooms →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Recent Bookings</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{stats?.recentBookings?.length || 0}</p>
          <Link href="/admin/bookings" className="mt-2 text-sm text-blue-600 hover:text-blue-800">
            View all bookings →
          </Link>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/admin/hotels/new"
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Add New Hotel
            </Link>
            <Link
              href="/admin/rooms/new"
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              Add New Room
            </Link>
            <Link
              href="/admin/hotels"
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Manage Hotels
            </Link>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              View Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
