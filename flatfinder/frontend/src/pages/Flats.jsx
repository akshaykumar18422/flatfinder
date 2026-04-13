import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../lib/api'
import FlatCard from '../components/FlatCard'

export default function Flats() {
  const [flats, setFlats] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    type: '',
  })

  const fetchFlats = async (nextFilters) => {
    setLoading(true)

    try {
      const params = new URLSearchParams()

      if (nextFilters.city) params.append('city', nextFilters.city)
      if (nextFilters.minPrice) params.append('minPrice', nextFilters.minPrice)
      if (nextFilters.maxPrice) params.append('maxPrice', nextFilters.maxPrice)
      if (nextFilters.bedrooms) params.append('bedrooms', nextFilters.bedrooms)
      if (nextFilters.type) params.append('type', nextFilters.type)

      const { data } = await api.get(`/flats?${params.toString()}`)
      setFlats(data)
    } catch {
      setFlats([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFlats(filters)
  }, [])

  const handleChange = (event) => {
    setFilters({ ...filters, [event.target.name]: event.target.value })
  }

  const handleSearch = (event) => {
    event.preventDefault()
    fetchFlats(filters)
  }

  const handleReset = () => {
    const resetFilters = { city: '', minPrice: '', maxPrice: '', bedrooms: '', type: '' }
    setFilters(resetFilters)
    fetchFlats(resetFilters)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Browse Flats</h1>
        <p className="text-gray-500 mt-1">Find the perfect flat that fits your lifestyle</p>
      </div>

      <div className="card p-6 mb-8">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <input
            type="text"
            name="city"
            value={filters.city}
            onChange={handleChange}
            placeholder="City"
            className="input-field lg:col-span-2"
          />
          <input type="number" name="minPrice" value={filters.minPrice} onChange={handleChange} placeholder="Min Rent (Rs.)" className="input-field" />
          <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleChange} placeholder="Max Rent (Rs.)" className="input-field" />
          <select name="bedrooms" value={filters.bedrooms} onChange={handleChange} className="input-field">
            <option value="">Bedrooms</option>
            {[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number} BHK</option>)}
          </select>
          <select name="type" value={filters.type} onChange={handleChange} className="input-field">
            <option value="">Type</option>
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="studio">Studio</option>
            <option value="villa">Villa</option>
          </select>
          <div className="flex gap-2 lg:col-span-6">
            <button type="submit" className="btn-primary flex-1 py-2.5">Search</button>
            <button type="button" onClick={handleReset} className="btn-secondary px-5 py-2.5">Reset</button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : flats.length === 0 ? (
        <div className="card text-center py-24 px-6 text-gray-400">
          <p className="text-xl font-medium text-gray-500">No flats found</p>
          <p className="text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-6">{flats.length} flat{flats.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {flats.map((flat) => <FlatCard key={flat._id} flat={flat} />)}
          </div>
        </>
      )}
    </div>
  )
}
