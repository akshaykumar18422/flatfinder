import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'

export default function EditFlat() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    city: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    type: 'apartment',
    amenities: '',
    images: '',
    available: true,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    api
      .get(`/flats/${id}`)
      .then((response) => {
        const flat = response.data
        setForm({
          title: flat.title || '',
          description: flat.description || '',
          price: flat.price || '',
          location: flat.location || '',
          city: flat.city || '',
          bedrooms: flat.bedrooms || '',
          bathrooms: flat.bathrooms || '',
          area: flat.area || '',
          type: flat.type || 'apartment',
          amenities: flat.amenities ? flat.amenities.join(', ') : '',
          images: flat.images ? flat.images.join(', ') : '',
          available: flat.available !== undefined ? flat.available : true,
        })
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setFetching(false))
  }, [id, navigate])

  const handleChange = (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm({ ...form, [event.target.name]: value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area: Number(form.area),
        available: Boolean(form.available),
        amenities: form.amenities ? form.amenities.split(',').map((amenity) => amenity.trim()).filter(Boolean) : [],
        images: form.images ? form.images.split(',').map((image) => image.trim()).filter(Boolean) : [],
      }

      await api.put(`/flats/${id}`, payload)
      navigate('/dashboard')
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update flat.')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Edit Flat</h1>
      <p className="text-gray-500 mb-8">Update your flat listing details</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Flat Title *</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} required className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={4} className="input-field resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Monthly Rent (Rs.) *</label>
            <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Type *</label>
            <select name="type" value={form.type} onChange={handleChange} className="input-field">
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="studio">Studio</option>
              <option value="villa">Villa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Location / Area *</label>
            <input type="text" name="location" value={form.location} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
            <input type="text" name="city" value={form.city} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bedrooms *</label>
            <input type="number" name="bedrooms" value={form.bedrooms} onChange={handleChange} required min="1" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bathrooms *</label>
            <input type="number" name="bathrooms" value={form.bathrooms} onChange={handleChange} required min="1" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Area (sq.ft) *</label>
            <input type="number" name="area" value={form.area} onChange={handleChange} required min="1" className="input-field" />
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input type="checkbox" name="available" id="available" checked={form.available} onChange={handleChange} className="w-4 h-4 text-primary-600 rounded" />
            <label htmlFor="available" className="text-sm font-medium text-gray-700">Mark as Available</label>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amenities (comma-separated)</label>
            <input type="text" name="amenities" value={form.amenities} onChange={handleChange} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URLs (comma-separated)</label>
            <input type="text" name="images" value={form.images} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary flex-1 py-3">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 disabled:opacity-60">{loading ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </form>
    </div>
  )
}
