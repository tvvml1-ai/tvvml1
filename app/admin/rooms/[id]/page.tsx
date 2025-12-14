'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function EditRoom() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hotels, setHotels] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    hotelId: '',
    name: '',
    description: '',
    type: '',
    pricePerNight: '',
    capacity: '',
    amenities: '',
    photos: '',
    availabilityCap: '',
  });
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    loadHotels();
    loadRoom();
  }, [id]);

  async function loadHotels() {
    try {
      const res = await fetch('/api/admin/hotels');
      const data = await res.json();
      setHotels(data.hotels || []);
    } catch (error) {
      console.error('Failed to load hotels:', error);
    }
  }

  async function loadRoom() {
    try {
      const res = await fetch(`/api/admin/rooms/${id}`);
      const data = await res.json();
      
      if (data.room) {
        const room = data.room;
        setFormData({
          hotelId: room.hotelId,
          name: room.name,
          description: room.description,
          type: room.type,
          pricePerNight: room.pricePerNight.toString(),
          capacity: room.capacity.toString(),
          amenities: JSON.parse(room.amenities).join(', '),
          photos: JSON.parse(room.photos).join(', '),
          availabilityCap: room.availabilityCap.toString(),
        });
      }
    } catch (error) {
      console.error('Failed to load room:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors: any = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.type.trim()) newErrors.type = 'Type is required';
    if (!formData.pricePerNight || parseFloat(formData.pricePerNight) <= 0) newErrors.pricePerNight = 'Valid price is required';
    if (!formData.capacity || parseInt(formData.capacity) <= 0) newErrors.capacity = 'Valid capacity is required';
    if (!formData.availabilityCap || parseInt(formData.availabilityCap) <= 0) newErrors.availabilityCap = 'Valid availability cap is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setSaving(true);

    try {
      const amenitiesArray = formData.amenities.split(',').map(a => a.trim()).filter(a => a);
      const photosArray = formData.photos.split(',').map(p => p.trim()).filter(p => p);

      const res = await fetch(`/api/admin/rooms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amenities: amenitiesArray,
          photos: photosArray,
        }),
      });

      if (res.ok) {
        router.push('/admin/rooms');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update room');
      }
    } catch (error) {
      console.error('Failed to update room:', error);
      alert('Failed to update room');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Loading room...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Edit Room</h1>
        <Link
          href="/admin/rooms"
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back to Rooms
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6 space-y-6">
          <div>
            <label htmlFor="hotelId" className="block text-sm font-medium text-gray-700">
              Hotel *
            </label>
            <select
              name="hotelId"
              id="hotelId"
              value={formData.hotelId}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                errors.hotelId ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select a hotel</option>
              {hotels.map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name} - {hotel.city}
                </option>
              ))}
            </select>
            {errors.hotelId && <p className="mt-1 text-sm text-red-600">{errors.hotelId}</p>}
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Room Name *
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description *
            </label>
            <textarea
              name="description"
              id="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                Room Type *
              </label>
              <input
                type="text"
                name="type"
                id="type"
                value={formData.type}
                onChange={handleChange}
                placeholder="e.g., Single, Double, Suite"
                className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                  errors.type ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
            </div>

            <div>
              <label htmlFor="pricePerNight" className="block text-sm font-medium text-gray-700">
                Price Per Night * ($)
              </label>
              <input
                type="number"
                name="pricePerNight"
                id="pricePerNight"
                step="0.01"
                value={formData.pricePerNight}
                onChange={handleChange}
                className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                  errors.pricePerNight ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.pricePerNight && <p className="mt-1 text-sm text-red-600">{errors.pricePerNight}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="capacity" className="block text-sm font-medium text-gray-700">
                Capacity * (guests)
              </label>
              <input
                type="number"
                name="capacity"
                id="capacity"
                value={formData.capacity}
                onChange={handleChange}
                className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                  errors.capacity ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity}</p>}
            </div>

            <div>
              <label htmlFor="availabilityCap" className="block text-sm font-medium text-gray-700">
                Availability Cap * (total rooms of this type)
              </label>
              <input
                type="number"
                name="availabilityCap"
                id="availabilityCap"
                value={formData.availabilityCap}
                onChange={handleChange}
                className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
                  errors.availabilityCap ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.availabilityCap && <p className="mt-1 text-sm text-red-600">{errors.availabilityCap}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="amenities" className="block text-sm font-medium text-gray-700">
              Amenities (comma-separated)
            </label>
            <input
              type="text"
              name="amenities"
              id="amenities"
              value={formData.amenities}
              onChange={handleChange}
              placeholder="King Bed, TV, Mini Bar, Balcony"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="photos" className="block text-sm font-medium text-gray-700">
              Photo URLs (comma-separated)
            </label>
            <input
              type="text"
              name="photos"
              id="photos"
              value={formData.photos}
              onChange={handleChange}
              placeholder="https://example.com/room1.jpg, https://example.com/room2.jpg"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm"
            />
          </div>
        </div>

        <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 space-x-3">
          <Link
            href="/admin/rooms"
            className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
