import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import FlatCard from '../components/FlatCard'

export default function Home() {
  const [flats, setFlats] = useState([])
  const [searchCity, setSearchCity] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api
      .get('/flats')
      .then((response) => setFlats(response.data.slice(0, 6)))
      .catch(() => {})
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()

    if (searchCity.trim()) {
      navigate(`/flats?city=${encodeURIComponent(searchCity.trim())}`)
      return
    }

    navigate('/flats')
  }

  const stats = [
    { label: 'Verified Listings', value: '2,400+' },
    { label: 'Major Cities', value: '50+' },
    { label: 'Tenant Matches', value: '10K+' },
  ]

  const features = [
    {
      badge: '01',
      title: 'Flexible Search',
      desc: 'Filter by city, budget, bedrooms, and property type to narrow options fast.',
    },
    {
      badge: '02',
      title: 'Trusted Listings',
      desc: 'Every home includes clear details so renters can make confident decisions.',
    },
    {
      badge: '03',
      title: 'Fast Booking Flow',
      desc: 'Send booking requests online and keep everything organized in one place.',
    },
  ]

  return (
    <div className="bg-slate-50">
      <section className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-primary-700 text-white py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-8 left-8 w-72 h-72 bg-primary-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] bg-amber-300 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-slate-100 backdrop-blur">
            Verified city rentals for modern tenants
          </div>

          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6 mt-6 leading-tight">
            Find a flat that feels right from the first shortlist
          </h1>

          <p className="text-xl text-slate-200 mb-10 max-w-2xl mx-auto">
            Browse verified rental homes across India, compare essentials in seconds, and
            book with confidence.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto bg-white/10 p-3 rounded-2xl border border-white/10 backdrop-blur">
            <input
              type="text"
              placeholder="Search by city (Mumbai, Delhi, Bengaluru...)"
              value={searchCity}
              onChange={(event) => setSearchCity(event.target.value)}
              className="flex-1 px-5 py-4 rounded-xl text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <button type="submit" className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-8 py-4 rounded-xl transition-colors">
              Search
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-3 mt-8 text-sm text-slate-200">
            {['Mumbai', 'Bengaluru', 'Delhi', 'Pune'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => navigate(`/flats?city=${city}`)}
                className="rounded-full border border-white/15 bg-white/10 px-4 py-2 hover:bg-white/15 transition-colors"
              >
                {city}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-8 mt-14">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center min-w-[9rem]">
                <div className="text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-slate-300 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold text-slate-900">Featured Listings</h2>
          <p className="text-slate-500 mt-2">Fresh homes from high-demand neighborhoods</p>
        </div>

        {flats.length === 0 ? (
          <div className="card text-center py-16 px-6 text-slate-500">
            <p className="text-lg font-medium text-slate-700">No featured listings are live yet.</p>
            <p className="mt-2">
              <Link to="/flats/add" className="text-primary-600 hover:underline">List the first flat</Link>
              {' '}and give renters something to explore.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {flats.map((flat) => <FlatCard key={flat._id} flat={flat} />)}
          </div>
        )}

        {flats.length > 0 && (
          <div className="text-center mt-10">
            <Link to="/flats" className="btn-primary py-3 px-8">View All Flats</Link>
          </div>
        )}
      </section>

      <section className="bg-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-slate-900">Why FlatFinder Works</h2>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="card p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-700 font-semibold text-lg flex items-center justify-center mx-auto mb-4">
                {feature.badge}
              </div>
              <h3 className="font-semibold text-lg text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-4 bg-primary-600 text-white text-center">
        <h2 className="font-display text-3xl font-bold mb-4">Have a Flat to Rent?</h2>
        <p className="text-primary-100 mb-8 max-w-lg mx-auto">
          List your property for free and reach thousands of verified tenants.
        </p>
        <Link to="/flats/add" className="bg-white text-primary-600 font-semibold px-8 py-3 rounded-xl hover:bg-gray-50 transition-colors">
          List Your Flat
        </Link>
      </section>
    </div>
  )
}
