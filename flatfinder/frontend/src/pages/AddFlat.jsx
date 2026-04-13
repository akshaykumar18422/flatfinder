import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

export default function AddFlat() {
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

      await api.post('/flats', payload)
      navigate('/dashboard')
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create flat.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">List Your Flat</h1>
      <p className="text-gray-500 mb-8">Fill in the details below to list your flat</p>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Flat Title *</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Modern 2BHK in Andheri" className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
            <textarea name="description" value={form.description} onChange={handleChange} required rows={4} placeholder="Describe your flat..." className="input-field resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Monthly Rent (Rs.) *</label>
            <input type="number" name="price" value={form.price} onChange={handleChange} required min="0" placeholder="25000" className="input-field" />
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
            <input type="text" name="location" value={form.location} onChange={handleChange} required placeholder="e.g. Andheri West" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
            <input type="text" name="city" value={form.city} onChange={handleChange} required placeholder="e.g. Mumbai" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bedrooms *</label>
            <input type="number" name="bedrooms" value={form.bedrooms} onChange={handleChange} required min="1" placeholder="2" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bathrooms *</label>
            <input type="number" name="bathrooms" value={form.bathrooms} onChange={handleChange} required min="1" placeholder="1" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Area (sq.ft) *</label>
            <input type="number" name="area" value={form.area} onChange={handleChange} required min="1" placeholder="850" className="input-field" />
          </div>
          <div className="flex items-center gap-3 pt-6">
            <input type="checkbox" name="available" id="available" checked={form.available} onChange={handleChange} className="w-4 h-4 text-primary-600 rounded" />
            <label htmlFor="available" className="text-sm font-medium text-gray-700">Mark as Available</label>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amenities (comma-separated)</label>
            <input type="text" name="amenities" value={form.amenities} onChange={handleChange} placeholder="WiFi, Parking, Gym, Swimming Pool" className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URLs (comma-separated)</label>
            <input type="text" name="images" value={form.images} onChange={handleChange} placeholder="https://example.com/image1.jpg, https://..." className="input-field" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary flex-1 py-3">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 disabled:opacity-60">{loading ? 'Listing...' : 'List Flat'}</button>
        </div>
      </form>
    </div>
  )
}
