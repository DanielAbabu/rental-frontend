import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import { useToast } from '../../components/Toast'

export default function AdminUsers() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [role, setRole] = useState('')
  const [approved, setApproved] = useState('')
  const [search, setSearch] = useState('')
  const { notify } = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  const query = useMemo(() => new URLSearchParams(location.search), [location.search])

  useEffect(() => {
    setPage(parseInt(query.get('page') || '1', 10))
    setLimit(parseInt(query.get('limit') || '10', 10))
    setRole(query.get('role') || '')
    setApproved(query.get('approved') || '')
    setSearch(query.get('search') || '')
  }, [query])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('limit', String(limit))
    if (role) params.set('role', role)
    if (approved) params.set('approved', approved)
    if (search) params.set('search', search)
    api.get(`/admin/users/?${params.toString()}`)
      .then(res => {
        setItems(res.data.items || [])
        setTotal(res.data.total || 0)
        setPage(res.data.page || page)
        setLimit(res.data.limit || limit)
      })
      .catch(err => notify('error', `Failed to load users: ${err.message}`))
      .finally(() => setLoading(false))
  }, [notify, page, limit, role, approved, search])

  const updateQuery = (next) => {
    const q = new URLSearchParams(location.search)
    Object.entries(next).forEach(([k, v]) => {
      if (v === '' || v == null) q.delete(k)
      else q.set(k, String(v))
    })
    navigate({ search: q.toString() })
  }

  const approve = async (username) => {
    try {
      await api.post('/admin/users/approve/', { username })
      notify('success', `Approved ${username}`)
      setItems((u) => u.filter(x => x.username !== username))
    } catch (err) {
      notify('error', `Approve failed: ${err.message}`)
    }
  }

  const deny = async (username) => {
    try {
      await api.post('/admin/users/deny/', { username })
      notify('success', `Denied ${username}`)
      setItems((u) => u.filter(x => x.username !== username))
    } catch (err) {
      notify('error', `Deny failed: ${err.message}`)
    }
  }

  const skeletonRows = Array.from({ length: 5 }).map((_, idx) => (
    <tr key={idx} className="border-t animate-pulse">
      {[...Array(6)].map((__, i) => (
        <td key={i} className="py-3">
          <div className="h-3 bg-gray-200 rounded" />
        </td>
      ))}
    </tr>
  ))

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Users</h2>
      <div className="card flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-sm text-gray-600">Role</label>
          <select className="w-44 p-2 border rounded" value={role} onChange={e=>updateQuery({ role: e.target.value, page: 1 })}>
            <option value="">All roles</option>
            <option value="tenant">Tenant</option>
            <option value="landlord">Landlord</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-600">Approval</label>
          <div className="flex gap-2">
            {[
              { label: 'All', value: '' },
              { label: 'Approved', value: 'true' },
              { label: 'Pending', value: 'false' },
            ].map(opt => (
              <button
                key={opt.value || 'all'}
                type="button"
                className={`px-3 py-2 border rounded-lg ${approved === opt.value ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-200 text-gray-700'}`}
                onClick={() => updateQuery({ approved: opt.value, page: 1 })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 min-w-[220px]">
          <label className="text-sm text-gray-600">Search</label>
          <input className="w-full p-2 border rounded" value={search} onChange={e=>updateQuery({ search: e.target.value, page: 1 })} placeholder="username, email, phone" />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm text-gray-600">Per page</label>
          <select className="w-24 p-2 border rounded" value={limit} onChange={e=>updateQuery({ limit: parseInt(e.target.value,10), page: 1 })}>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Phone</th>
              <th className="py-2 pr-4">Approved</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && skeletonRows}
            {!loading && items.map(u => (
              <tr key={u.username} className="border-t">
                <td className="py-2 pr-4">{u.username}</td>
                <td className="py-2 pr-4 capitalize">{u.role}</td>
                <td className="py-2 pr-4">{u.email || '-'}</td>
                <td className="py-2 pr-4">{u.phone || '-'}</td>
                <td className="py-2 pr-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${u.approved ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                    {u.approved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td className="py-2">
                  {u.approved ? (
                    <span className="text-sm text-gray-500">No actions</span>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        className="btn-primary px-3 py-1"
                        onClick={() => approve(u.username)}
                      >
                        Approve
                      </button>
                      <button
                        className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-3 py-1 rounded-lg"
                        onClick={() => deny(u.username)}
                      >
                        Deny
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  <div className="space-y-2">
                    <p className="font-semibold text-gray-700">No users found</p>
                    <p className="text-sm text-gray-500">Try clearing filters to see all approved and pending users.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="flex justify-between items-center mt-4">
          <p className="text-sm text-gray-600">Total: {total}</p>
          <div className="flex gap-2 items-center">
            <button className="px-3 py-1 border rounded" disabled={page<=1} onClick={()=>updateQuery({ page: page-1 })}>Prev</button>
            <span className="px-3 py-1">Page {page}</span>
            <button className="px-3 py-1 border rounded" disabled={(page*limit)>=total} onClick={()=>updateQuery({ page: page+1 })}>Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}
