import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { useToast } from '../../components/Toast'

export default function TenantListings() {
  const { push } = useToast()
  const [items, setItems] = useState([])
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [applyingId, setApplyingId] = useState(null)
  const [messageMap, setMessageMap] = useState({})

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/contracts/available/', { params: { search } })
      setItems(res.data.items || [])
    } catch (err) {
      push({ title: 'Failed to load listings', description: err.message || 'Error', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const loadApplications = async () => {
    try {
      const res = await api.get('/contracts/applications/')
      setApplications(res.data.items || [])
    } catch (err) {
      push({ title: 'Failed to load applications', description: err.message || 'Error', type: 'error' })
    }
  }

  useEffect(() => {
    load()
    loadApplications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Available Listings</h1>
        <div className="flex gap-2">
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Search by name or address"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn-primary" onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Search'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && Array.from({ length: 6 }).map((_, idx) => (
          <div key={`s-${idx}`} className="card animate-pulse h-48" />
        ))}
        {!loading && items.map((p) => (
          <div key={p.id} className="card space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-gray-600">{p.address}</p>
              </div>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded-lg capitalize">{p.property_type}</span>
            </div>
            <div className="text-sm text-gray-700 flex flex-wrap gap-3">
              <span>{p.bedrooms} bd / {p.bathrooms} ba</span>
              <span>{p.size_sqft} sqft</span>
              <span className="font-semibold">Birr {p.rent_price}</span>
            </div>
            <p className="text-sm text-gray-600 line-clamp-2">{p.description || 'No description'}</p>
            <p className="text-xs text-gray-500">Landlord: {p.landlord_name}</p>
            <div className="space-y-2">
              <textarea
                className="border rounded-lg w-full px-3 py-2 text-sm"
                rows={2}
                placeholder="Message to landlord (optional)"
                value={messageMap[p.id] || ''}
                onChange={(e) => setMessageMap({ ...messageMap, [p.id]: e.target.value })}
              />
              <button
                className="btn-primary w-full"
                disabled={applyingId === p.id}
                onClick={async () => {
                  setApplyingId(p.id)
                  try {
                    await api.post('/contracts/applications/', { property: p.id, message: messageMap[p.id] || '' })
                    push({ title: 'Application sent', description: p.name, type: 'success' })
                    setMessageMap({ ...messageMap, [p.id]: '' })
                    await loadApplications()
                  } catch (err) {
                    push({ title: 'Failed to apply', description: err.message || 'Error', type: 'error' })
                  } finally {
                    setApplyingId(null)
                  }
                }}
              >
                {applyingId === p.id ? 'Submitting…' : 'Apply'}
              </button>
            </div>
          </div>
        ))}
        {!loading && items.length === 0 && (
          <div className="card col-span-full text-center text-gray-500 py-10">No listings available</div>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-3">My Applications</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="py-2">Property</th>
                <th className="py-2">Status</th>
                <th className="py-2">Message</th>
                <th className="py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id} className="border-t">
                  <td className="py-2">{a.property_name}</td>
                  <td className="py-2 capitalize">{a.status}</td>
                  <td className="py-2 text-gray-700">{a.message || '-'}</td>
                  <td className="py-2 text-gray-500">{a.updated_at ? new Date(a.updated_at).toLocaleString() : '-'}</td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-500">No applications yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
