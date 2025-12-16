import { useEffect, useState } from 'react'
import api from '../lib/api'
import { useToast } from '../components/Toast'

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)
  const { notify } = useToast()

  const load = async () => {
    try {
      const res = await api.get('/notifications/', { params: { page, limit } })
      setItems(res.data.items || [])
      setTotal(res.data.total || 0)
    } catch (err) {
      notify('error', err.message || 'Failed to load notifications')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit])

  const markRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read/`)
      await load()
    } catch (err) {
      // ignore
    }
  }

  const onTenantMarkPaid = async (paymentId, notifId) => {
    try {
      await api.post(`/payments/${paymentId}/tenant-mark-paid/`)
      await markRead(notifId)
      notify('success', 'Marked as paid. Awaiting verification.')
    } catch (err) {
      notify('error', err.message || 'Failed to mark as paid')
    }
  }

  const onVerify = async (paymentId, notifId) => {
    try {
      await api.post(`/payments/${paymentId}/verify/`)
      await markRead(notifId)
      notify('success', 'Payment verified')
    } catch (err) {
      notify('error', err.message || 'Failed to verify')
    }
  }

  const onReject = async (paymentId, notifId) => {
    try {
      await api.post(`/payments/${paymentId}/reject/`)
      await markRead(notifId)
      notify('success', 'Payment rejected')
    } catch (err) {
      notify('error', err.message || 'Failed to reject')
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Notifications</h1>
        <div className="flex gap-2">
          <select className="border rounded-lg px-2 py-2" value={limit} onChange={(e) => setLimit(parseInt(e.target.value, 10))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No notifications</div>
        ) : (
          <ul className="divide-y">
            {items.map(n => (
              <li key={n.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{n.title}</div>
                  <div className="text-sm text-gray-600">{n.body}</div>
                </div>
                <div className="flex gap-2">
                  {!n.is_read && n.type === 'payment_due' && n.data?.payment_id && (
                    <button className="btn-primary" onClick={() => onTenantMarkPaid(n.data.payment_id, n.id)}>Paid</button>
                  )}
                  {!n.is_read && n.type === 'payment_marked_paid' && n.data?.payment_id && (
                    <>
                      <button className="btn-primary" onClick={() => onVerify(n.data.payment_id, n.id)}>Verify</button>
                      <button className="border rounded-lg px-3 py-2" onClick={() => onReject(n.data.payment_id, n.id)}>Reject</button>
                    </>
                  )}
                  <button className="border rounded-lg px-3 py-2" onClick={() => markRead(n.id)}>
                    {n.is_read ? 'Read' : 'Mark read'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between p-4">
          <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
          <div className="flex gap-2">
            <button className="border rounded-lg px-3 py-2" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
            <button className="border rounded-lg px-3 py-2" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}
