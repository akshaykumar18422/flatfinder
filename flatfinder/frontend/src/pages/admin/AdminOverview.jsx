import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { formatDate, formatPrice } from '../../utils/formatters'

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function AdminOverview() {
  const [users, setUsers] = useState([])
  const [flats, setFlats] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [userResponse, flatResponse, bookingResponse] = await Promise.all([
          api.get('/auth/users'),
          api.get('/flats'),
          api.get('/flats/bookings/all'),
        ])

        setUsers(userResponse.data)
        setFlats(flatResponse.data)
        setBookings(bookingResponse.data)
        setError('')
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load admin overview.')
      } finally {
        setLoading(false)
      }
    }

    fetchOverview()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <h2 className="font-semibold text-lg text-slate-900">Overview unavailable</h2>
        <p className="text-slate-500 mt-2">{error}</p>
      </div>
    )
  }

  const pendingBookings = bookings.filter((booking) => booking.status === 'pending').length
  const adminCount = users.filter((user) => user.role === 'admin').length
  const availableFlats = flats.filter((flat) => flat.available).length
  const listedCities = new Set(flats.map((flat) => flat.city)).size

  const statCards = [
    { label: 'Total Users', value: users.length, tone: 'text-blue-600 bg-blue-50' },
    { label: 'Admins', value: adminCount, tone: 'text-slate-700 bg-slate-100' },
    { label: 'Live Flats', value: availableFlats, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Pending Bookings', value: pendingBookings, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Listed Cities', value: listedCities, tone: 'text-fuchsia-600 bg-fuchsia-50' },
  ]

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className={`inline-flex rounded-2xl px-3 py-2 text-sm font-semibold ${card.tone}`}>
              {card.label}
            </div>
            <div className="text-3xl font-bold text-slate-900 mt-4">{card.value}</div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.2fr,0.8fr] gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-semibold text-lg text-slate-900">Recent users</h2>
              <p className="text-sm text-slate-500 mt-1">Newest accounts across the platform.</p>
            </div>
            <Link to="/admin/users" className="text-sm font-semibold text-primary-600 hover:underline">
              View all
            </Link>
          </div>

          <div className="space-y-4">
            {users.slice(0, 5).map((user) => (
              <div key={user._id} className="flex items-center justify-between gap-4 border border-slate-100 rounded-2xl px-4 py-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-900">{user.name}</div>
                  <div className="text-sm text-slate-500 truncate">{user.email}</div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                    {user.role}
                  </span>
                  <div className="text-xs text-slate-400 mt-2">{formatDate(user.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-semibold text-lg text-slate-900">Booking queue</h2>
              <p className="text-sm text-slate-500 mt-1">Latest tenant requests needing attention.</p>
            </div>
            <Link to="/admin/bookings" className="text-sm font-semibold text-primary-600 hover:underline">
              Open queue
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
              No bookings have been created yet.
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.slice(0, 5).map((booking) => (
                <div key={booking._id} className="rounded-2xl border border-slate-100 px-4 py-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900">{booking.flat?.title || 'Flat booking'}</div>
                      <div className="text-sm text-slate-500 mt-1">{booking.user?.name || 'Unknown user'}</div>
                      <div className="text-xs text-slate-400 mt-2">
                        {formatDate(booking.startDate)} to {formatDate(booking.endDate)}
                      </div>
                    </div>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[booking.status] || 'bg-slate-100 text-slate-600'}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.1fr,0.9fr] gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-semibold text-lg text-slate-900">Latest listings</h2>
              <p className="text-sm text-slate-500 mt-1">Recent flats currently visible to renters.</p>
            </div>
            <Link to="/admin/flats" className="text-sm font-semibold text-primary-600 hover:underline">
              Manage flats
            </Link>
          </div>

          <div className="space-y-4">
            {flats.slice(0, 4).map((flat) => (
              <div key={flat._id} className="rounded-2xl border border-slate-100 px-4 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="font-medium text-slate-900">{flat.title}</div>
                    <div className="text-sm text-slate-500 mt-1">{flat.location}, {flat.city}</div>
                    <div className="text-sm text-slate-400 mt-2">{flat.owner?.name || 'Owner unavailable'}</div>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-semibold text-primary-600">{formatPrice(flat.price)}</div>
                    <span className={`inline-flex mt-2 rounded-full px-2.5 py-1 text-xs font-semibold ${flat.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {flat.available ? 'Available' : 'Booked'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 bg-slate-900 text-white">
          <h2 className="font-semibold text-lg">Quick admin actions</h2>
          <p className="text-sm text-slate-300 mt-2">
            Jump straight into the main moderation flows.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            <Link to="/admin/users" className="rounded-2xl bg-white/10 hover:bg-white/15 px-4 py-4 transition-colors">
              <div className="font-semibold">Review users</div>
              <div className="text-sm text-slate-300 mt-1">Check roles and remove bad accounts.</div>
            </Link>
            <Link to="/admin/flats" className="rounded-2xl bg-white/10 hover:bg-white/15 px-4 py-4 transition-colors">
              <div className="font-semibold">Check listings</div>
              <div className="text-sm text-slate-300 mt-1">Moderate published properties.</div>
            </Link>
            <Link to="/admin/bookings" className="rounded-2xl bg-white/10 hover:bg-white/15 px-4 py-4 transition-colors">
              <div className="font-semibold">Process bookings</div>
              <div className="text-sm text-slate-300 mt-1">Confirm or cancel requests fast.</div>
            </Link>
            <a
              href="mailto:support@flatfinder.com"
              className="rounded-2xl bg-white/10 hover:bg-white/15 px-4 py-4 transition-colors"
            >
              <div className="font-semibold">Support inbox</div>
              <div className="text-sm text-slate-300 mt-1">Follow up on escalations.</div>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
