import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { formatDate, formatPrice } from '../../utils/formatters'

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const { data } = await api.get('/flats/bookings/all')
        setBookings(data)
        setError('')
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load bookings.')
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await api.put(`/flats/bookings/${bookingId}/status`, { status })
      setBookings((currentBookings) => currentBookings.map((booking) => (
        booking._id === bookingId ? { ...booking, status: data.status } : booking
      )))
      setActionError('')
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Failed to update booking.')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length
  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Bookings</h2>
          <p className="text-slate-500 mt-1">Approve pending requests and keep booking status clean.</p>
        </div>
        <div className="text-sm text-slate-500">{bookings.length} total bookings</div>
      </div>

      {(error || actionError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error || actionError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="text-sm text-slate-500">Pending</div>
          <div className="text-3xl font-bold text-amber-600 mt-2">{pendingCount}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Confirmed</div>
          <div className="text-3xl font-bold text-emerald-600 mt-2">{confirmedCount}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Cancelled</div>
          <div className="text-3xl font-bold text-red-600 mt-2">
            {bookings.filter((booking) => booking.status === 'cancelled').length}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-6 py-4 font-medium">Flat</th>
                <th className="px-6 py-4 font-medium">Tenant</th>
                <th className="px-6 py-4 font-medium">Dates</th>
                <th className="px-6 py-4 font-medium">Total</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-slate-50 align-top">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{booking.flat?.title || 'Flat booking'}</div>
                    <div className="text-slate-400 text-xs mt-1">{booking.flat?.city || '--'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-900">{booking.user?.name || 'Unknown user'}</div>
                    <div className="text-slate-400 text-xs mt-1">{booking.user?.email || '--'}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {formatDate(booking.startDate)} to {formatDate(booking.endDate)}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{formatPrice(booking.totalPrice)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[booking.status] || 'bg-slate-100 text-slate-600'}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {booking.status === 'pending' ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="button"
                          onClick={() => handleBookingStatus(booking._id, 'confirmed')}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold px-3 py-2 rounded-lg transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingStatus(booking._id, 'cancelled')}
                          className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold px-3 py-2 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">No action needed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
