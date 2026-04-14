import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const firstName = user?.name?.trim() ? user.name.trim().split(' ')[0] : 'User'

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl text-gray-900">FlatFinder</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className={`text-sm font-medium transition-colors ${isActive('/') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Home</Link>
            <Link to="/flats" className={`text-sm font-medium transition-colors ${isActive('/flats') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Browse Flats</Link>
            {user && (
              <>
                <Link to="/flats/add" className={`text-sm font-medium transition-colors ${isActive('/flats/add') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>List Flat</Link>
                <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isActive('/dashboard') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Dashboard</Link>
                {user.role === 'admin' && (
                  <Link to="/admin/overview" className={`text-sm font-medium transition-colors ${location.pathname.startsWith('/admin') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Admin</Link>
                )}
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">Hi, <span className="font-semibold text-gray-900">{firstName}</span></span>
                <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign Up</Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 flex flex-col gap-3">
            <Link to="/" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-2 py-1" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/flats" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-2 py-1" onClick={() => setMenuOpen(false)}>Browse Flats</Link>
            {user && (
              <>
                <Link to="/flats/add" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-2 py-1" onClick={() => setMenuOpen(false)}>List Flat</Link>
                <Link to="/dashboard" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-2 py-1" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                {user.role === 'admin' && <Link to="/admin/overview" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-2 py-1" onClick={() => setMenuOpen(false)}>Admin</Link>}
              </>
            )}
            <div className="flex gap-3 pt-2 border-t border-gray-100 mt-1">
              {user ? (
                <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4 w-full">Logout</button>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary text-sm py-2 px-4 flex-1 text-center" onClick={() => setMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4 flex-1 text-center" onClick={() => setMenuOpen(false)}>Sign Up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
