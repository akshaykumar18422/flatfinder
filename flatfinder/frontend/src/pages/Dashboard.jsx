import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FlatCard from '../components/FlatCard'
import api from '../lib/api'
import { formatDate, formatPrice } from '../utils/formatters'

export default function Dashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [myFlats, setMyFlats] = useState([])
  const [activeTab, setActiveTab] = useState('bookings')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingResponse, flatResponse] = await Promise.all([
          api.get('/flats/bookings/my'),
          api.get('/flats/my-flats'),
        ])

        setBookings(bookingResponse.data)
        setMyFlats(flatResponse.data)
      } catch {
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleDeleteFlat = async (id) => {
    if (!window.confirm('Delete this flat?')) return

    try {
      await api.delete(`/flats/${id}`)
      setMyFlats((currentFlats) => currentFlats.filter((flat) => flat._id !== id))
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link to="/flats/add" className="btn-primary py-2.5 px-6 self-start">+ List a Flat</Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[
          { label: 'My Bookings', value: bookings.length, color: 'bg-blue-50 text-blue-700' },
          { label: 'My Listings', value: myFlats.length, color: 'bg-green-50 text-green-700' },
          { label: 'Active Flats', value: myFlats.filter((flat) => flat.available).length, color: 'bg-purple-50 text-purple-700' },
        ].map((stat) => (
          <div key={stat.label} className="card p-6">
            <div className={`text-3xl font-bold ${stat.color.split(' ')[1]} mb-1`}>{stat.value}</div>
            <div className="text-gray-500 text-sm">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        {['bookings', 'listings'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'bookings' && (
        <div>
          {bookings.length === 0 ? (
            <div className="card text-center py-16 text-gray-400">
              <p>No bookings yet. <Link to="/flats" className="text-primary-600 hover:underline">Browse flats</Link></p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking._id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{booking.flat?.title || 'Flat'}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{booking.flat?.location}, {booking.flat?.city}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {formatDate(booking.startDate)} to {formatDate(booking.endDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">{formatPrice(booking.totalPrice)}</div>
                      <div className="text-xs text-gray-400">Total</div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[booking.status] || 'bg-gray-100 text-gray-600'}`}>{booking.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'listings' && (
        <div>
          {myFlats.length === 0 ? (
            <div className="card text-center py-16 text-gray-400">
              <p>No listings yet. <Link to="/flats/add" className="text-primary-600 hover:underline">Add your first flat</Link></p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myFlats.map((flat) => (
                <div key={flat._id} className="relative group">
                  <FlatCard flat={flat} />
                  <div className="flex gap-2 mt-2">
                    <Link to={`/flats/edit/${flat._id}`} className="flex-1 text-center btn-secondary text-sm py-2">Edit</Link>
                    <button onClick={() => handleDeleteFlat(flat._id)} className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold py-2 px-4 rounded-lg text-sm transition-colors">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
