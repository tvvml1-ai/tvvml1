'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function HotelsPage() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    minPrice: '',
    maxPrice: '',
    minRating: '',
    amenities: '',
    checkIn: '',
    checkOut: '',
  });

  useEffect(() => {
    loadHotels();
  }, []);

  async function loadHotels() {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const res = await fetch(`/api/hotels?${params.toString()}`);
      const data = await res.json();
      setHotels(data.hotels || []);
    } catch (error) {
      console.error('Failed to load hotels:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    loadHotels();
  };

  const renderStars = (rating: number) => {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading hotels...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Find Your Perfect Hotel</h1>
          <p className="text-gray-600">Search and book from our selection of hotels</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <form onSubmit={handleSearch} className="bg-white p-6 rounded-lg shadow space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>

              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  name="search"
                  id="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Hotel name or city"
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  id="city"
                  value={filters.city}
                  onChange={handleFilterChange}
                  placeholder="Enter city"
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    placeholder="Min"
                    className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    placeholder="Max"
                    className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="minRating" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Rating
                </label>
                <select
                  name="minRating"
                  id="minRating"
                  value={filters.minRating}
                  onChange={handleFilterChange}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                >
                  <option value="">Any</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>

              <div>
                <label htmlFor="checkIn" className="block text-sm font-medium text-gray-700 mb-1">
                  Check In
                </label>
                <input
                  type="date"
                  name="checkIn"
                  id="checkIn"
                  value={filters.checkIn}
                  onChange={handleFilterChange}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                />
              </div>

              <div>
                <label htmlFor="checkOut" className="block text-sm font-medium text-gray-700 mb-1">
                  Check Out
                </label>
                <input
                  type="date"
                  name="checkOut"
                  id="checkOut"
                  value={filters.checkOut}
                  onChange={handleFilterChange}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                />
              </div>

              <div>
                <label htmlFor="amenities" className="block text-sm font-medium text-gray-700 mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  name="amenities"
                  id="amenities"
                  value={filters.amenities}
                  onChange={handleFilterChange}
                  placeholder="WiFi, Pool, Gym"
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium"
              >
                Apply Filters
              </button>
            </form>
          </div>

          <div className="lg:col-span-3">
            <div className="space-y-6">
              {hotels.map((hotel) => (
                <div key={hotel.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="md:flex">
                    <div className="md:flex-shrink-0">
                      <div className="h-48 w-full md:w-48 bg-gray-300 flex items-center justify-center">
                        {hotel.photos && hotel.photos[0] ? (
                          <img
                            src={hotel.photos[0]}
                            alt={hotel.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-gray-400">No image</span>
                        )}
                      </div>
                    </div>
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <Link href={`/hotels/${hotel.id}`}>
                            <h3 className="text-xl font-semibold text-gray-900 hover:text-blue-600">
                              {hotel.name}
                            </h3>
                          </Link>
                          <p className="text-sm text-gray-500 mt-1">{hotel.city}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-yellow-400 text-lg">
                            {renderStars(hotel.averageRating)}
                          </div>
                          <p className="text-sm text-gray-500">
                            {hotel.averageRating.toFixed(1)} ({hotel.totalReviews} reviews)
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-gray-600 text-sm line-clamp-2">{hotel.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {hotel.amenities.slice(0, 4).map((amenity: string, index: number) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {amenity}
                          </span>
                        ))}
                        {hotel.amenities.length > 4 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            +{hotel.amenities.length - 4} more
                          </span>
                        )}
                      </div>
                      <div className="mt-4 flex justify-between items-center">
                        <div>
                          {hotel.rooms && hotel.rooms.length > 0 && (
                            <p className="text-sm text-gray-500">
                              From <span className="text-xl font-bold text-gray-900">
                                ${Math.min(...hotel.rooms.map((r: any) => r.pricePerNight))}
                              </span> /night
                            </p>
                          )}
                        </div>
                        <Link
                          href={`/hotels/${hotel.id}`}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {hotels.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No hotels found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
