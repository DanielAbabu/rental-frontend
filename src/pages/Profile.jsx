import { useEffect, useState } from 'react'
import api from '../lib/api'

export default function Profile() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me/')
        setData(res.data)
      } catch (err) {
        setError(err.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-8 border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Profile</h1>
        {loading && <div className="animate-pulse text-slate-500">Loading profile...</div>}
        {error && <div className="text-red-600">{error}</div>}
        {data && (
          <div className="space-y-4">
            <ProfileRow label="Username" value={data.username} />
            <ProfileRow label="Email" value={data.email || '—'} />
            <ProfileRow label="Role" value={capitalize(data.role)} />
            <ProfileRow label="Approved" value={data.is_approved ? 'Yes' : 'Pending'} />
            <ProfileRow label="User ID" value={data.id} />
          </div>
        )}
      </div>
    </div>
  )
}

function ProfileRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
      <span className="text-slate-500 text-sm uppercase tracking-wide">{label}</span>
      <span className="text-slate-900 font-medium">{value}</span>
    </div>
  )
}

function capitalize(str = '') {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''
}