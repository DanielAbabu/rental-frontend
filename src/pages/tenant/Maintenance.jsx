import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function TenantMaintenance() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [status, setStatus] = useState(q.get('status') || '');
  const [searchTerm, setSearchTerm] = useState(q.get('search') || '');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({ title: '', description: '' });

  const skeletonRows = Array.from({ length: 4 }).map((_, idx) => (
    <tr key={idx} className="border-t animate-pulse">
      {[...Array(5)].map((__, i) => (
        <td key={i} className="py-2">
          <div className="h-3 bg-gray-200 rounded" />
        </td>
      ))}
    </tr>
  ));

  const resetForm = () => {
    setForm({ title: '', description: '' });
    setEditing(null);
  };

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

  const onCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      push({ title: 'Validation', description: 'Title is required', type: 'warning' });
      return;
    }
    try {
      if (editing) {
        await api.patch(`/maintenance/${editing.id}/`, form);
        push({ title: 'Request updated', description: editing.title, type: 'success' });
      } else {
        const res = await api.post('/maintenance/', form);
        push({ title: 'Request submitted', description: `#${res.data.id}`, type: 'success' });
      }
      resetForm();
      setPage(1);
      await load();
    } catch (err) {
      push({ title: 'Failed to submit', description: err.message || 'Error', type: 'error' });
    }
  };

  const onEdit = (item) => {
    setEditing(item);
    setForm({ title: item.title || '', description: item.description || '' });
  };

  const onDelete = async (item) => {
    if (!window.confirm('Delete this request?')) return;
    try {
      await api.delete(`/maintenance/${item.id}/`);
      push({ title: 'Deleted', description: item.title, type: 'success' });
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
      await load();
    } catch (err) {
      push({ title: 'Delete failed', description: err.message || 'Error', type: 'error' });
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={onCreate} className="card col-span-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">{editing ? 'Edit Request' : 'New Request'}</h2>
            {editing && <button type="button" className="text-sm text-blue-600" onClick={resetForm}>Cancel</button>}
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600">Title</label>
              <input className="border rounded-lg w-full px-3 py-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Description</label>
              <textarea className="border rounded-lg w-full px-3 py-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full">{editing ? 'Save Changes' : 'Submit'}</button>
          </div>
        </form>

        <div className="card col-span-2">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="py-2">Title</th>
                  <th className="py-2">Property</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Created</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && skeletonRows}
                {!loading && items.map((m) => {
                  const canEdit = ['open', 'in_progress'].includes(m.status);
                  return (
                    <tr key={m.id} className="border-t">
                      <td className="py-2">{m.title || m.description}</td>
                      <td className="py-2">{m.property}</td>
                      <td className="py-2">
                        <span className="px-2 py-1 rounded-full text-xs bg-gray-100 capitalize">{m.status.replace('_', ' ')}</span>
                      </td>
                      <td className="py-2">{m.created_at ? new Date(m.created_at).toLocaleDateString() : '-'}</td>
                      <td className="py-2">
                        <div className="flex gap-2">
                          <button className="px-3 py-1 border rounded disabled:opacity-40" disabled={!canEdit} onClick={() => canEdit && onEdit(m)}>Edit</button>
                          <button className="px-3 py-1 border border-red-200 text-red-600 rounded disabled:opacity-40" disabled={!canEdit} onClick={() => canEdit && onDelete(m)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-500">
                      <div className="space-y-2">
                        <p className="font-semibold text-gray-700">No requests yet</p>
                        <p className="text-sm text-gray-500">Submit a request with the form on the left to let your landlord know.</p>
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
    </div>
  );
}
