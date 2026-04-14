import { createContext, useContext, useEffect, useState } from 'react'
import api from '../lib/api'

const AuthContext = createContext()

const normalizeUser = (value) => {
  if (!value || !value.token) {
    return null
  }

  const fallbackName = typeof value.email === 'string' && value.email.includes('@')
    ? value.email.split('@')[0]
    : 'User'
  const name = typeof value.name === 'string' && value.name.trim() ? value.name.trim() : fallbackName

  return {
    ...value,
    name,
    role: value.role || 'user',
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = window.localStorage.getItem('flatfinder_user')

    if (stored) {
      try {
        const parsed = normalizeUser(JSON.parse(stored))

        if (!parsed) {
          window.localStorage.removeItem('flatfinder_user')
        } else {
          setUser(parsed)
          api.defaults.headers.common.Authorization = `Bearer ${parsed.token}`
        }
      } catch {
        window.localStorage.removeItem('flatfinder_user')
      }
    }

    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    const normalizedUser = normalizeUser(data)

    if (!normalizedUser) {
      throw new Error('Invalid login response')
    }

    setUser(normalizedUser)
    window.localStorage.setItem('flatfinder_user', JSON.stringify(normalizedUser))
    api.defaults.headers.common.Authorization = `Bearer ${normalizedUser.token}`
    return normalizedUser
  }

  const register = async (name, email, password, phone) => {
    const { data } = await api.post('/auth/register', { name, email, password, phone })
    const normalizedUser = normalizeUser(data)

    if (!normalizedUser) {
      throw new Error('Invalid registration response')
    }

    setUser(normalizedUser)
    window.localStorage.setItem('flatfinder_user', JSON.stringify(normalizedUser))
    api.defaults.headers.common.Authorization = `Bearer ${normalizedUser.token}`
    return normalizedUser
  }

  const logout = () => {
    setUser(null)
    window.localStorage.removeItem('flatfinder_user')
    delete api.defaults.headers.common.Authorization
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
