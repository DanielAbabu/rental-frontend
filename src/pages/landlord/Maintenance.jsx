import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Maintenance() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [status, setStatus] = useState(q.get('status') || '');
  const [searchTerm, setSearchTerm] = useState(q.get('search') || '');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (status) params.status = status;
      if (searchTerm) params.search = searchTerm;
      const res = await api.get('/maintenance/', { params });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      push({ title: 'Failed to load maintenance', description: err.message || 'Error', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status, searchTerm]);

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await api.patch(`/maintenance/${id}/`, { status: newStatus });
      push({ title: 'Updated', description: `Status: ${res.data.status}`, type: 'success' });
      await load();
    } catch (err) {
      push({ title: 'Failed to update', description: err.message || 'Error', type: 'error' });
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Maintenance</h1>
        <div className="flex gap-2">
          <input className="border rounded-lg px-3 py-2" placeholder="Search title/description" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <select className="border rounded-lg px-2 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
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
                <th className="py-2">Title</th>
                <th className="py-2">Property</th>
                <th className="py-2">Tenant</th>
                <th className="py-2">Status</th>
                <th className="py-2">Created</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="py-2">{m.title}</td>
                  <td className="py-2">{m.property}</td>
                  <td className="py-2">{m.tenant}</td>
                  <td className="py-2">{m.status}</td>
                  <td className="py-2">{m.created_at ? new Date(m.created_at).toLocaleDateString() : '-'}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button className="border rounded-lg px-3 py-1" onClick={() => updateStatus(m.id, 'open')}>Open</button>
                      <button className="border rounded-lg px-3 py-1" onClick={() => updateStatus(m.id, 'in_progress')}>In Progress</button>
                      <button className="border rounded-lg px-3 py-1" onClick={() => updateStatus(m.id, 'resolved')}>Resolved</button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-gray-500">No maintenance requests found</td>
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
