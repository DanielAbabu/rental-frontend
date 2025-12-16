import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function TenantPayments() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [status, setStatus] = useState(q.get('status') || '');
  const [month, setMonth] = useState(q.get('month') || '');
  const [year, setYear] = useState(q.get('year') || '');
  const [loading, setLoading] = useState(false);
  const [actioningId, setActioningId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (status) params.status = status;
      if (month) params.month = month;
      if (year) params.year = year;
      const res = await api.get('/payments/', { params });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      push({ title: 'Failed to load payments', description: err.message || 'Error', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status, month, year]);

  const markPaid = async (paymentId) => {
    setActioningId(paymentId);
    try {
      await api.post(`/payments/${paymentId}/tenant-mark-paid/`);
      push({ title: 'Marked as paid', description: 'Awaiting verification', type: 'success' });
      await load();
    } catch (err) {
      push({ title: 'Failed to mark paid', description: err.message || 'Error', type: 'error' });
    } finally {
      setActioningId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const skeletonRows = Array.from({ length: 4 }).map((_, idx) => (
    <tr key={idx} className="border-t animate-pulse">
      {[...Array(6)].map((__, i) => (
        <td key={i} className="py-2">
          <div className="h-3 bg-gray-200 rounded" />
        </td>
      ))}
    </tr>
  ));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Payments</h1>
        <div className="flex gap-2">
          <select className="border rounded-lg px-2 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <input className="border rounded-lg px-3 py-2 w-28" placeholder="Month" value={month} onChange={(e) => setMonth(e.target.value)} />
          <input className="border rounded-lg px-3 py-2 w-28" placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} />
          <select className="border rounded-lg px-2 py-2" value={limit} onChange={(e) => setLimit(parseInt(e.target.value, 10))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="py-2">Property</th>
                <th className="py-2">Month</th>
                <th className="py-2">Year</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
                <th className="py-2">Paid At</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && skeletonRows}
              {!loading && items.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="py-2">{p.property}</td>
                  <td className="py-2">{p.month}</td>
                  <td className="py-2">{p.year}</td>
                  <td className="py-2">{p.amount}</td>
                  <td className="py-2">{p.status}</td>
                  <td className="py-2">{p.paid_at ? new Date(p.paid_at).toLocaleDateString() : '-'}</td>
                  <td className="py-2">
                    {['pending', 'overdue'].includes(p.status) ? (
                      <button
                        className="btn-primary px-3 py-1 disabled:opacity-50"
                        disabled={actioningId === p.id}
                        onClick={() => markPaid(p.id)}
                      >
                        {actioningId === p.id ? 'Sending…' : 'Mark Paid'}
                      </button>
                    ) : (
                      <span className="text-gray-500 text-sm">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-500">
                    <div className="space-y-2">
                      <p className="font-semibold text-gray-700">No payments yet</p>
                      <p className="text-sm text-gray-500">New payments will show up right after your landlord records them.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
          <div className="flex gap-2">
            <button className="border rounded-lg px-3 py-2" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
            <button className="border rounded-lg px-3 py-2" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
