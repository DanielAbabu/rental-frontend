import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Contracts() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [searchTerm, setSearchTerm] = useState(q.get('search') || '');
  const [status, setStatus] = useState(q.get('status') || '');

  const [viewing, setViewing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actioningId, setActioningId] = useState(null);

  const onTerminate = async (contract) => {
    if (!window.confirm(`Terminate contract for ${contract.tenant_name || contract.tenant} at ${contract.property_name}?`)) return;
    setActioningId(contract.id);
    try {
      await api.post(`/contracts/${contract.id}/terminate/`);
      push({ title: 'Contract terminated', description: `#${contract.id}`, type: 'success' });
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
      await load();
    } catch (err) {
      push({ title: 'Terminate failed', description: err.message || 'Error', type: 'error' });
    }
    setActioningId(null);
  };

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (searchTerm) params.search = searchTerm;
      if (status) params.status = status;
      const res = await api.get('/contracts/list/', { params });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      push({ title: 'Failed to load contracts', description: err.message || 'Error', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchTerm, status]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Contracts</h1>
        <div className="flex gap-2">
          <input className="border rounded-lg px-3 py-2" placeholder="Search property/tenant" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <select className="border rounded-lg px-2 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="border rounded-lg px-2 py-2" value={limit} onChange={(e) => setLimit(parseInt(e.target.value, 10))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>
      <div className="card mb-8">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="py-2">Property</th>
                  <th className="py-2">Tenant</th>
                  <th className="py-2">Monthly Rent</th>
                  <th className="py-2">Start</th>
                  <th className="py-2">End</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={`s-${idx}`} className="border-t animate-pulse">
                      {[...Array(6)].map((__, i) => (
                        <td key={i} className="py-2"><div className="h-3 bg-gray-200 rounded" /></td>
                      ))}
                    </tr>
                  ))
                )}
                {!loading && items.map((c) => (
                  <tr key={c.id} className="border-t hover:bg-gray-50">
                    <td className="py-2">
                      <button className="text-left w-full" onClick={() => setViewing(c)}>{c.property_name}</button>
                    </td>
                    <td className="py-2">{c.tenant_name || c.tenant}</td>
                    <td className="py-2">{c.monthly_rent}</td>
                    <td className="py-2">{c.start_date}</td>
                    <td className="py-2">{c.end_date || '-'}</td>
                    <td className="py-2">{c.is_active ? 'Active' : 'Inactive'}</td>
                    <td className="py-2">
                      <div className="flex gap-2">
                          <button className="px-3 py-1 border rounded" onClick={() => setViewing(c)}>View</button>
                          <button
                            className="px-3 py-1 border border-red-200 text-red-600 rounded disabled:opacity-50"
                            disabled={!c.is_active || actioningId === c.id}
                            onClick={() => onTerminate(c)}
                          >
                            {actioningId === c.id ? 'Terminating…' : 'Terminate'}
                          </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-gray-500">No contracts found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">Page {page} of {Math.max(1, Math.ceil(total / limit))}</div>
            <div className="flex gap-2">
              <button className="border rounded-lg px-3 py-2" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
              <button className="border rounded-lg px-3 py-2" disabled={page >= Math.max(1, Math.ceil(total / limit))} onClick={() => setPage((p) => Math.min(Math.max(1, Math.ceil(total / limit)), p + 1))}>Next</button>
            </div>
          </div>
        </div>
      {viewing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">Contract Details</h3>
                <p className="text-sm text-gray-500">Property: {viewing.property_name}</p>
              </div>
              <button className="text-gray-500 hover:text-gray-700" onClick={() => setViewing(null)}>✕</button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Tenant</p>
                <p className="font-medium">{viewing.tenant_name || viewing.tenant}</p>
              </div>
              <div>
                <p className="text-gray-500">Monthly Rent</p>
                <p className="font-medium">{viewing.monthly_rent}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <p className="font-medium">{viewing.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div>
                <p className="text-gray-500">Deposit</p>
                <p className="font-medium">{viewing.deposit_amount ?? '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Start</p>
                <p className="font-medium">{viewing.start_date}</p>
              </div>
              <div>
                <p className="text-gray-500">End</p>
                <p className="font-medium">{viewing.end_date || 'Not set'}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              <p>Notes: {viewing.notes || 'No notes provided.'}</p>
            </div>
            <div className="flex justify-end">
              <button className="btn-primary" onClick={() => setViewing(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
