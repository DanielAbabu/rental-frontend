import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function TenantContracts() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [status, setStatus] = useState(q.get('status') || '');
  const [searchTerm, setSearchTerm] = useState(q.get('search') || '');
  const [loading, setLoading] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [actioningId, setActioningId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (status) params.status = status;
      if (searchTerm) params.search = searchTerm;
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
  }, [page, limit, status, searchTerm]);

  const onTerminate = async (contract) => {
    if (!window.confirm('Terminate this contract?')) return;
    setActioningId(contract.id);
    try {
      await api.post(`/contracts/${contract.id}/terminate/`);
      push({ title: 'Contract terminated', description: `#${contract.id}`, type: 'success' });
      setViewing(null);
      await load();
    } catch (err) {
      push({ title: 'Terminate failed', description: err.message || 'Error', type: 'error' });
    } finally {
      setActioningId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const skeletonRows = Array.from({ length: 4 }).map((_, idx) => (
    <tr key={idx} className="border-t animate-pulse">
      {[...Array(5)].map((__, i) => (
        <td key={i} className="py-2">
          <div className="h-3 bg-gray-200 rounded" />
        </td>
      ))}
    </tr>
  ));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My Contracts</h1>
        <div className="flex gap-2">
          <input className="border rounded-lg px-3 py-2" placeholder="Search property" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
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
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="py-2">Property</th>
                <th className="py-2">Monthly Rent</th>
                <th className="py-2">Start</th>
                <th className="py-2">End</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading && skeletonRows}
              {!loading && items.map((c) => (
                <tr key={c.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setViewing(c)}>
                  <td className="py-2">{c.property_name}</td>
                  <td className="py-2">{c.monthly_rent}</td>
                  <td className="py-2">{c.start_date}</td>
                  <td className="py-2">{c.end_date || '-'}</td>
                  <td className="py-2">{c.is_active ? 'Active' : 'Inactive'}</td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-gray-500">
                    <div className="space-y-2">
                      <p className="font-semibold text-gray-700">No contracts yet</p>
                      <p className="text-sm text-gray-500">When your landlord assigns you a contract, it will appear here.</p>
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
      {viewing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">Contract Details</h3>
                <p className="text-sm text-gray-500">Property: {viewing.property_name}</p>
              </div>
              <button className="text-gray-500 hover:text-gray-700" onClick={() => setViewing(null)}>✕</button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Monthly Rent</p>
                <p className="font-medium">{viewing.monthly_rent}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <p className="font-medium">{viewing.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div>
                <p className="text-gray-500">Start</p>
                <p className="font-medium">{viewing.start_date}</p>
              </div>
              <div>
                <p className="text-gray-500">End</p>
                <p className="font-medium">{viewing.end_date || 'Not set'}</p>
              </div>
              <div>
                <p className="text-gray-500">Deposit</p>
                <p className="font-medium">{viewing.deposit_amount ?? '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Payment Day</p>
                <p className="font-medium">{viewing.payment_day ?? '-'}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              <p>Notes: {viewing.notes || 'No notes provided.'}</p>
            </div>
            <div className="flex justify-end">
              <div className="flex gap-2">
                {viewing.is_active && (
                  <button
                    className="border border-red-200 text-red-600 rounded px-3 py-2 disabled:opacity-50"
                    disabled={actioningId === viewing.id}
                    onClick={() => onTerminate(viewing)}
                  >
                    {actioningId === viewing.id ? 'Terminating…' : 'Terminate'}
                  </button>
                )}
                <button className="btn-primary" onClick={() => setViewing(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
