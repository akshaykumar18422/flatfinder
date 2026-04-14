import { useEffect, useState } from 'react'
import api from '../lib/api'
import { formatDate, formatPrice } from '../utils/formatters'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [flats, setFlats] = useState([])
  const [bookings, setBookings] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [userResponse, flatResponse, bookingResponse] = await Promise.all([
          api.get('/auth/users'),
          api.get('/flats'),
          api.get('/flats/bookings/all'),
        ])

        setUsers(userResponse.data)
        setFlats(flatResponse.data)
        setBookings(bookingResponse.data)
      } catch {
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [])

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return

    try {
      await api.delete(`/auth/users/${id}`)
      setUsers((currentUsers) => currentUsers.filter((user) => user._id !== id))
    } catch {
    }
  }

  const handleDeleteFlat = async (id) => {
    if (!window.confirm('Delete this flat?')) return

    try {
      await api.delete(`/flats/${id}`)
      setFlats((currentFlats) => currentFlats.filter((flat) => flat._id !== id))
    } catch {
    }
  }

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await api.put(`/flats/bookings/${bookingId}/status`, { status })
      setBookings((currentBookings) => currentBookings.map((booking) => (
        booking._id === bookingId ? { ...booking, status: data.status } : booking
      )))
    } catch {
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage all users, flats, and bookings</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: users.length, icon: 'US', color: 'text-blue-600' },
          { label: 'Total Flats', value: flats.length, icon: 'HT', color: 'text-green-600' },
          { label: 'Total Bookings', value: bookings.length, icon: 'BK', color: 'text-purple-600' },
          { label: 'Available Flats', value: flats.filter((flat) => flat.available).length, icon: 'OK', color: 'text-teal-600' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 font-semibold flex items-center justify-center mx-auto mb-3">
              {stat.icon}
            </div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-gray-500 text-xs mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {['overview', 'users', 'flats', 'bookings'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Recent Users</h3>
            <div className="space-y-3">
              {users.slice(0, 5).map((user) => (
                <div key={user._id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{user.name}</div>
                      <div className="text-xs text-gray-400">{user.email}</div>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{user.role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Recent Bookings</h3>
            <div className="space-y-3">
              {bookings.slice(0, 5).map((booking) => (
                <div key={booking._id} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{booking.flat?.title || 'Flat'}</div>
                    <div className="text-xs text-gray-400">{booking.user?.name}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColors[booking.status]}`}>{booking.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Joined</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{user.role}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDeleteUser(user._id)} className="text-red-600 hover:text-red-800 font-medium text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'flats' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-4 font-medium">Title</th>
                  <th className="px-6 py-4 font-medium">City</th>
                  <th className="px-6 py-4 font-medium">Price</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {flats.map((flat) => (
                  <tr key={flat._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{flat.title}</td>
                    <td className="px-6 py-4 text-gray-500">{flat.city}</td>
                    <td className="px-6 py-4 text-gray-900 font-medium">{formatPrice(flat.price)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${flat.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{flat.available ? 'Available' : 'Booked'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDeleteFlat(flat._id)} className="text-red-600 hover:text-red-800 font-medium text-xs">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-4 font-medium">Flat</th>
                  <th className="px-6 py-4 font-medium">Tenant</th>
                  <th className="px-6 py-4 font-medium">Dates</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{booking.flat?.title || '--'}</td>
                    <td className="px-6 py-4 text-gray-500">{booking.user?.name || '--'}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{formatDate(booking.startDate)} to {formatDate(booking.endDate)}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{formatPrice(booking.totalPrice)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColors[booking.status]}`}>{booking.status}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <button onClick={() => handleBookingStatus(booking._id, 'confirmed')} className="text-green-600 hover:text-green-800 font-medium text-xs">Confirm</button>
                            <button onClick={() => handleBookingStatus(booking._id, 'cancelled')} className="text-red-600 hover:text-red-800 font-medium text-xs">Cancel</button>
                          </>
                        )}
                        {booking.status !== 'pending' && <span className="text-gray-400 text-xs">--</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
