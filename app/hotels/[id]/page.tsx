'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function HotelDetails() {
  const params = useParams();
  const id = params.id as string;
  const [hotel, setHotel] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [userBookings, setUserBookings] = useState<any[]>([]);

  useEffect(() => {
    loadHotelData();
    loadReviews();
  }, [id]);

  async function loadHotelData() {
    try {
      const res = await fetch(`/api/hotels/${id}`);
      const data = await res.json();
      setHotel(data.hotel);
    } catch (error) {
      console.error('Failed to load hotel:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadReviews() {
    try {
      const res = await fetch(`/api/reviews?hotelId=${id}`);
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  }

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedBookingId) {
      alert('Please select a booking to review');
      return;
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedBookingId,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });

      if (res.ok) {
        setShowReviewModal(false);
        setReviewForm({ rating: 5, comment: '' });
        setSelectedBookingId('');
        loadReviews();
        loadHotelData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
      alert('Failed to submit review. Please make sure you are logged in.');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="text-yellow-400">
        {'★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading hotel details...</div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">Hotel not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/hotels" className="text-blue-600 hover:text-blue-800 mb-4 inline-block">
          ← Back to Hotels
        </Link>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">{hotel.name}</h1>
                <p className="text-gray-600">{hotel.address}, {hotel.city}</p>
                {hotel.phone && <p className="text-gray-600">Phone: {hotel.phone}</p>}
                {hotel.email && <p className="text-gray-600">Email: {hotel.email}</p>}
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end mb-1">
                  {renderStars(hotel.averageRating)}
                  <span className="ml-2 text-xl font-bold text-gray-900">
                    {hotel.averageRating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{hotel.totalReviews} reviews</p>
              </div>
            </div>

            {hotel.photos && hotel.photos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {hotel.photos.slice(0, 3).map((photo: string, index: number) => (
                  <div key={index} className="h-64 bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={photo}
                      alt={`${hotel.name} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">About</h2>
              <p className="text-gray-700">{hotel.description}</p>
            </div>

            {hotel.amenities && hotel.amenities.length > 0 && (
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-3">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities.map((amenity: string, index: number) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Available Rooms</h2>
            <div className="space-y-4">
              {hotel.rooms && hotel.rooms.length > 0 ? (
                hotel.rooms.map((room: any) => (
                  <div key={room.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900">{room.name}</h3>
                        <p className="text-gray-600 mt-1">{room.description}</p>
                        <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                          <span>Type: {room.type}</span>
                          <span>•</span>
                          <span>Capacity: {room.capacity} guests</span>
                          {room.availableCount !== undefined && (
                            <>
                              <span>•</span>
                              <span>Available: {room.availableCount}</span>
                            </>
                          )}
                        </div>
                        {room.amenities && room.amenities.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {room.amenities.map((amenity: string, index: number) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                              >
                                {amenity}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="ml-6 text-right">
                        <p className="text-3xl font-bold text-gray-900">${room.pricePerNight}</p>
                        <p className="text-sm text-gray-500">per night</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No rooms available</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">Reviews</h2>
              <button
                onClick={() => setShowReviewModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
              >
                Write a Review
              </button>
            </div>

            <div className="space-y-6">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review.id} className="border-b pb-6 last:border-b-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">{review.user.name}</p>
                        {renderStars(review.rating)}
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Write a Review</h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="mb-4">
                <label htmlFor="bookingId" className="block text-sm font-medium text-gray-700 mb-1">
                  Booking ID *
                </label>
                <input
                  type="text"
                  id="bookingId"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                  placeholder="Enter your booking ID"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  You can only review completed bookings
                </p>
              </div>

              <div className="mb-4">
                <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-1">
                  Rating *
                </label>
                <select
                  id="rating"
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                  required
                >
                  <option value="5">5 Stars - Excellent</option>
                  <option value="4">4 Stars - Very Good</option>
                  <option value="3">3 Stars - Good</option>
                  <option value="2">2 Stars - Fair</option>
                  <option value="1">1 Star - Poor</option>
                </select>
              </div>

              <div className="mb-6">
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
                  Comment *
                </label>
                <textarea
                  id="comment"
                  rows={4}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                  placeholder="Share your experience..."
                  required
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
