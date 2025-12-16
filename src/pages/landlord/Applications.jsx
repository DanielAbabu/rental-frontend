import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { useToast } from '../../components/Toast'

export default function LandlordApplications() {
  const { push } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [decisionId, setDecisionId] = useState(null)
  const [formMap, setFormMap] = useState({})
  const [statusFilter, setStatusFilter] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/contracts/applications/review/', { params: statusFilter ? { status: statusFilter } : {} })
      setItems(res.data.items || [])
    } catch (err) {
      push({ title: 'Failed to load applications', description: err.message || 'Error', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter])

  const updateForm = (id, patch) => setFormMap((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }))

  const act = async (id, action) => {
    setDecisionId(id)
    try {
      const payload = { action }
      const form = formMap[id] || {}
      if (action === 'accept') {
        payload.start_date = form.start_date
        payload.end_date = form.end_date
        payload.deposit_amount = form.deposit_amount || 0
        if (!payload.start_date || !payload.end_date) {
          push({ title: 'Dates required', description: 'Provide start and end date', type: 'warning' })
          setDecisionId(null)
          return
        }
      }
      await api.post(`/contracts/applications/${id}/decision/`, payload)
      push({ title: `Application ${action}`, description: `ID ${id}`, type: 'success' })
      await load()
    } catch (err) {
      push({ title: 'Action failed', description: err.message || 'Error', type: 'error' })
    } finally {
      setDecisionId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Applications</h1>
        <select className="border rounded-lg px-3 py-2" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-[900px] text-sm">
          <thead>
            <tr className="text-left text-gray-600">
              <th className="py-2">Property</th>
              <th className="py-2">Tenant</th>
              <th className="py-2">Message</th>
              <th className="py-2">Applied On</th>
              <th className="py-2">Status</th>
              <th className="py-2">Dates & Rent/Deposit</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="py-6 text-center text-gray-500">Loading…</td></tr>
            )}
            {!loading && items.map((a) => {
              const form = formMap[a.id] || {}
              return (
                <tr key={a.id} className="border-t align-top">
                  <td className="py-2 font-medium">{a.property_name}</td>
                  <td className="py-2">
                    <div className="font-medium">{a.tenant_name}</div>
                    <div className="text-xs text-gray-600">@{a.tenant_username}</div>
                    <div className="text-xs text-gray-600">{a.tenant_email || '-'}</div>
                    <div className="text-xs text-gray-600">{a.tenant_phone || '-'}</div>
                  </td>
                  <td className="py-2 max-w-xs text-gray-700">{a.message || '-'}</td>
                  <td className="py-2 text-sm text-gray-700">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}</td>
                  <td className="py-2 capitalize">{a.status}</td>
                  <td className="py-2 text-sm text-gray-700">
                    <div className="flex flex-col gap-2">
                      <input type="date" className="border rounded-lg px-2 py-1" value={form.start_date || ''} onChange={(e) => updateForm(a.id, { start_date: e.target.value })} />
                      <input type="date" className="border rounded-lg px-2 py-1" value={form.end_date || ''} onChange={(e) => updateForm(a.id, { end_date: e.target.value })} />
                      <div className="text-xs text-gray-600">Monthly Rent: <span className="font-medium">Br {a.monthly_rent}</span></div>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        className="border rounded-lg px-2 py-1"
                        placeholder="Deposit"
                        value={form.deposit_amount ?? a.monthly_rent ?? ''}
                        onChange={(e) => updateForm(a.id, { deposit_amount: e.target.value })}
                      />
                    </div>
                  </td>
                  <td className="py-2">
                    {a.status === 'pending' ? (
                      <div className="flex flex-col gap-2 min-w-[140px]">
                        <button className="btn-primary" disabled={decisionId === a.id} onClick={() => act(a.id, 'accept')}>
                          {decisionId === a.id ? 'Saving…' : 'Accept & Create Contract'}
                        </button>
                        <button className="border rounded-lg px-3 py-2 text-red-600" disabled={decisionId === a.id} onClick={() => act(a.id, 'decline')}>
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-600">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
            {!loading && items.length === 0 && (
              <tr><td colSpan={6} className="py-6 text-center text-gray-500">No applications</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
