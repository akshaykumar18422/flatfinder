import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/formatters'

export default function FlatCard({ flat }) {
  const placeholderImg = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80'

  return (
    <div className="card overflow-hidden group">
      <div className="relative h-52 overflow-hidden bg-gray-100">
        <img
          src={flat.images && flat.images.length > 0 ? flat.images[0] : placeholderImg}
          alt={flat.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(event) => {
            event.target.src = placeholderImg
          }}
        />
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${flat.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {flat.available ? 'Available' : 'Booked'}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-semibold text-gray-700 capitalize">{flat.type}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-900 text-base leading-tight line-clamp-1">{flat.title}</h3>
        </div>

        <div className="flex items-center gap-1 text-gray-500 mb-3">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-sm line-clamp-1">{flat.location}, {flat.city}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {flat.bedrooms} BHK
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {flat.bathrooms} Bath
          </span>
          <span>{flat.area} sq.ft</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-primary-600">{formatPrice(flat.price)}</span>
            <span className="text-sm text-gray-500">/month</span>
          </div>
          <Link to={`/flats/${flat._id}`} className="btn-primary text-sm py-2 px-4">View Details</Link>
        </div>
      </div>
    </div>
  )
}
