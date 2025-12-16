import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { useToast } from '../../components/Toast'

export default function AdminContracts() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [status, setStatus] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const { notify } = useToast()

  useEffect(() => {
    setLoading(true)
    const params = { page, limit }
    if (status) params.status = status
    if (searchTerm) params.search = searchTerm
    api.get('/admin/contracts/', { params })
      .then(res => {
        setItems(res.data.items || [])
        setTotal(res.data.total || 0)
      })
      .catch(err => notify('error', `Failed to load contracts: ${err.message}`))
      .finally(() => setLoading(false))
  }, [notify, page, limit, status, searchTerm])

  if (loading) return <div className="text-center py-10">Loading contracts...</div>

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Contracts</h2>
      <div className="flex items-center justify-between">
        <input className="border rounded-lg px-3 py-2" placeholder="Search tenant/property" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <div className="flex gap-2">
          <select className="border rounded-lg px-2 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="border rounded-lg px-2 py-2" value={limit} onChange={(e) => setLimit(parseInt(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="card">No contracts found.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="py-2 pr-4">Tenant</th>
                <th className="py-2 pr-4">Property</th>
                <th className="py-2 pr-4">Start</th>
                <th className="py-2 pr-4">End</th>
                <th className="py-2 pr-4">Active</th>
              </tr>
            </thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id} className="border-t">
                  <td className="py-2 pr-4">{c.tenant_name || c.tenant}</td>
                  <td className="py-2 pr-4">{c.property_name || c.property}</td>
                  <td className="py-2 pr-4">{c.start_date}</td>
                  <td className="py-2 pr-4">{c.end_date}</td>
                  <td className="py-2 pr-4">{c.is_active ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">Page {page} of {Math.max(1, Math.ceil(total / limit))}</div>
            <div className="flex gap-2">
              <button className="border rounded-lg px-3 py-2" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</button>
              <button className="border rounded-lg px-3 py-2" disabled={page >= Math.max(1, Math.ceil(total / limit))} onClick={() => setPage(p => Math.min(Math.max(1, Math.ceil(total / limit)), p + 1))}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
