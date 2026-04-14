import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import { formatPrice } from '../utils/formatters'

export default function FlatDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [flat, setFlat] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState({ startDate: '', endDate: '', message: '' })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [bookingError, setBookingError] = useState('')
  const placeholderImg = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80'

  useEffect(() => {
    api
      .get(`/flats/${id}`)
      .then((response) => setFlat(response.data))
      .catch(() => navigate('/flats'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleBook = async (event) => {
    event.preventDefault()

    if (!user) {
      navigate('/login')
      return
    }

    setBookingLoading(true)
    setBookingError('')
    setBookingSuccess('')

    try {
      await api.post(`/flats/${id}/book`, booking)
      setBookingSuccess('Booking request submitted successfully!')
      setBooking({ startDate: '', endDate: '', message: '' })
    } catch (error) {
      setBookingError(error.response?.data?.message || 'Booking failed.')
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!flat) {
    return null
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/flats" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 text-sm font-medium">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-2xl overflow-hidden h-72 sm:h-96 mb-6 bg-gray-100">
            <img
              src={flat.images && flat.images.length > 0 ? flat.images[0] : placeholderImg}
              alt={flat.title}
              className="w-full h-full object-cover"
              onError={(event) => {
                event.target.src = placeholderImg
              }}
            />
          </div>

          <div className="card p-6 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-gray-900">{flat.title}</h1>
                <p className="text-gray-500 mt-1 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {flat.location}, {flat.city}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary-600">{formatPrice(flat.price)}</div>
                <div className="text-gray-500 text-sm">/month</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 py-4 border-y border-gray-100 mb-4">
              {[
                { label: 'Bedrooms', value: `${flat.bedrooms} BHK` },
                { label: 'Bathrooms', value: flat.bathrooms },
                { label: 'Area', value: `${flat.area} sq.ft` },
                { label: 'Type', value: flat.type },
                { label: 'Status', value: flat.available ? 'Available' : 'Unavailable' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="text-xs text-gray-400 uppercase tracking-wide">{item.label}</div>
                  <div className="font-semibold text-gray-800 capitalize mt-0.5">{item.value}</div>
                </div>
              ))}
            </div>

            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed">{flat.description}</p>

            {flat.amenities && flat.amenities.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold text-gray-900 mb-2">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {flat.amenities.map((amenity, index) => (
                    <span key={index} className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">{amenity}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {flat.owner && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Owner Details</h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-lg">
                  {flat.owner.name ? flat.owner.name.charAt(0).toUpperCase() : 'O'}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{flat.owner.name}</div>
                  <div className="text-sm text-gray-500">{flat.owner.email}</div>
                  {flat.owner.phone && <div className="text-sm text-gray-500">{flat.owner.phone}</div>}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-display text-xl font-bold text-gray-900 mb-5">Book This Flat</h3>

            {bookingSuccess && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm mb-4">{bookingSuccess}</div>}
            {bookingError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{bookingError}</div>}

            {!flat.available ? (
              <div className="text-center py-6 text-gray-500">
                <p>This flat is currently unavailable.</p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Move-in Date</label>
                  <input
                    type="date"
                    value={booking.startDate}
                    onChange={(event) => setBooking({ ...booking, startDate: event.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Move-out Date</label>
                  <input
                    type="date"
                    value={booking.endDate}
                    onChange={(event) => setBooking({ ...booking, endDate: event.target.value })}
                    required
                    min={booking.startDate || new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Message (Optional)</label>
                  <textarea
                    value={booking.message}
                    onChange={(event) => setBooking({ ...booking, message: event.target.value })}
                    rows={3}
                    placeholder="Any message for the owner..."
                    className="input-field resize-none"
                  />
                </div>
                {user ? (
                  <button type="submit" disabled={bookingLoading} className="btn-primary w-full py-3 disabled:opacity-60">
                    {bookingLoading ? 'Submitting...' : 'Request Booking'}
                  </button>
                ) : (
                  <Link to="/login" className="btn-primary w-full py-3 block text-center">Login to Book</Link>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
