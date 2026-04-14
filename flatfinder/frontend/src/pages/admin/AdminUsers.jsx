import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../utils/formatters'

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/auth/users')
        setUsers(data)
        setError('')
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Failed to load users.')
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser?._id) {
      setActionError('You cannot delete the admin account you are currently using.')
      return
    }

    if (!window.confirm('Delete this user account?')) {
      return
    }

    try {
      await api.delete(`/auth/users/${userId}`)
      setUsers((currentUsers) => currentUsers.filter((user) => user._id !== userId))
      setActionError('')
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || 'Failed to delete user.')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-72">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const adminCount = users.filter((user) => user.role === 'admin').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Users</h2>
          <p className="text-slate-500 mt-1">Review every account on the platform in one place.</p>
        </div>
        <div className="text-sm text-slate-500">
          {users.length} total users, {adminCount} admin{adminCount !== 1 ? 's' : ''}
        </div>
      </div>

      {(error || actionError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error || actionError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="text-sm text-slate-500">Members</div>
          <div className="text-3xl font-bold text-slate-900 mt-2">{users.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Admins</div>
          <div className="text-3xl font-bold text-primary-600 mt-2">{adminCount}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate-500">Newest Signup</div>
          <div className="text-lg font-semibold text-slate-900 mt-2">
            {users[0] ? formatDate(users[0].createdAt) : '--'}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Phone</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Joined</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{user.name}</td>
                  <td className="px-6 py-4 text-slate-500">{user.email}</td>
                  <td className="px-6 py-4 text-slate-500">{user.phone || '--'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{formatDate(user.createdAt)}</td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(user._id)}
                      disabled={user._id === currentUser?._id}
                      className="text-red-600 hover:text-red-800 font-semibold disabled:text-slate-300 disabled:cursor-not-allowed"
                    >
                      {user._id === currentUser?._id ? 'Current Admin' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
