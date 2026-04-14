import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import { formatPrice } from '../../utils/formatters'

export default function AdminFlats() {
  const [flats, setFlats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    const fetchFlats = async () => {
      try {
        const { data } = await api.get('/flats')
        setFlats(data)
        setError('')
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load flats.')
      } finally {
        setLoading(false)
      }
    }

    fetchFlats()
  }, [])

  const handleDeleteFlat = async (flatId) => {
    if (!window.confirm('Delete this flat listing?')) {
      return
    }

    try {
      await api.delete(`/flats/${flatId}`)
      setFlats((currentFlats) => currentFlats.filter((flat) => flat._id !== flatId))
      setActionError('')
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Failed to delete flat.')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const availableCount = flats.filter((flat) => flat.available).length
  const cityCount = new Set(flats.map((flat) => flat.city)).size

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Flats</h2>
          <p className="text-slate-500 mt-1">Moderate property listings and remove anything invalid.</p>
        </div>
        <div className="text-sm text-slate-500">{flats.length} total listings</div>
      </div>

      {(error || actionError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error || actionError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="text-sm text-slate-500">Published Flats</div>
          <div className="text-3xl font-bold text-slate-900 mt-2">{flats.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Available Now</div>
          <div className="text-3xl font-bold text-emerald-600 mt-2">{availableCount}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Covered Cities</div>
          <div className="text-3xl font-bold text-primary-600 mt-2">{cityCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {flats.map((flat) => (
          <div key={flat._id} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="font-semibold text-slate-900">{flat.title}</div>
                <div className="text-sm text-slate-500 mt-1">{flat.location}, {flat.city}</div>
                <div className="text-sm text-slate-400 mt-2">Owner: {flat.owner?.name || 'Unknown owner'}</div>
              </div>
              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${flat.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {flat.available ? 'Available' : 'Booked'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-slate-400">Rent</div>
                <div className="font-semibold text-slate-900 mt-1">{formatPrice(flat.price)}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-slate-400">Type</div>
                <div className="font-semibold text-slate-900 mt-1 capitalize">{flat.type}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-slate-400">Bedrooms</div>
                <div className="font-semibold text-slate-900 mt-1">{flat.bedrooms} BHK</div>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3">
                <div className="text-slate-400">Area</div>
                <div className="font-semibold text-slate-900 mt-1">{flat.area} sq.ft</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-5">
              <Link to={`/flats/${flat._id}`} className="btn-secondary text-center flex-1 py-2.5">
                View Listing
              </Link>
              <button
                type="button"
                onClick={() => handleDeleteFlat(flat._id)}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold py-2.5 px-4 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
