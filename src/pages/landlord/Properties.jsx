import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../lib/api';
import { useToast } from '../../components/Toast';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Properties() {
  const q = useQuery();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(q.get('page') || '1', 10));
  const [limit, setLimit] = useState(parseInt(q.get('limit') || '10', 10));
  const [searchTerm, setSearchTerm] = useState(q.get('search') || '');

  const [form, setForm] = useState({
    name: '',
    address: '',
    property_type: 'apartment',
    bedrooms: 0,
    bathrooms: 0,
    size_sqft: 0,
    rent_price: 0,
    description: '',
    is_available: true,
    available_from: '',
  });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', address: '' });
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (searchTerm) params.search = searchTerm;
      const res = await api.get('/contracts/properties/', { params });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      push({ title: 'Failed to load properties', description: err.message || 'Error', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchTerm]);

  const onCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) {
      push({ title: 'Validation', description: 'Name and address are required', type: 'warning' });
      return;
    }
    try {
      setCreating(true);
      const payload = {
        ...form,
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        size_sqft: Number(form.size_sqft) || 0,
        rent_price: Number(form.rent_price) || 0,
        available_from: form.available_from || null,
      };
      const res = await api.post('/contracts/properties/', payload);
      push({ title: 'Property created', description: res.data.name, type: 'success' });
      setForm({
        name: '', address: '', property_type: 'apartment', bedrooms: 0, bathrooms: 0,
        size_sqft: 0, rent_price: 0, description: '', is_available: true, available_from: ''
      });
      // Refresh first page to show newest
      setPage(1);
      await load();
    } catch (err) {
      push({ title: 'Failed to create property', description: err.message || 'Error', type: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My Properties</h1>
        <div className="flex gap-2">
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Search by name or address"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select className="border rounded-lg px-2 py-2" value={limit} onChange={(e) => setLimit(parseInt(e.target.value, 10))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={onCreate} className="card col-span-1">
          <h2 className="font-medium mb-3">New Property</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600">Name</label>
              <input className="border rounded-lg w-full px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Address</label>
              <input className="border rounded-lg w-full px-3 py-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-gray-600">Type</label>
              <select className="border rounded-lg w-full px-3 py-2" value={form.property_type} onChange={(e) => setForm({ ...form, property_type: e.target.value })}>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="condo">Condo</option>
                <option value="townhouse">Townhouse</option>
                <option value="studio">Studio</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600">Bedrooms</label>
                <input type="number" min={0} className="border rounded-lg w-full px-3 py-2" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm text-gray-600">Bathrooms</label>
                <input type="number" min={0} className="border rounded-lg w-full px-3 py-2" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600">Size (sqft)</label>
                <input type="number" min={0} className="border rounded-lg w-full px-3 py-2" value={form.size_sqft} onChange={(e) => setForm({ ...form, size_sqft: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm text-gray-600">Rent Price</label>
                <input type="number" min={0} step="0.01" className="border rounded-lg w-full px-3 py-2" value={form.rent_price} onChange={(e) => setForm({ ...form, rent_price: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600">Available From</label>
              <input type="date" className="border rounded-lg w-full px-3 py-2" value={form.available_from} onChange={(e) => setForm({ ...form, available_from: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <input id="is_available" type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
              <label htmlFor="is_available" className="text-sm text-gray-600">Is Available</label>
            </div>
            <div>
              <label className="block text-sm text-gray-600">Description</label>
              <textarea className="border rounded-lg w-full px-3 py-2" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={creating}>{creating ? 'Creating…' : 'Create'}</button>
          </div>
        </form>

        <div className="card col-span-2">
          <div className="overflow-x-auto">
            <table className="min-w-[1100px] text-sm">
              <thead>
                <tr className="text-left text-gray-600">
                  <th className="py-2">Name</th>
                  <th className="py-2">Address</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Beds/Baths</th>
                  <th className="py-2">Size</th>
                  <th className="py-2">Rent</th>
                  <th className="py-2">Available</th>
                  <th className="py-2">Created</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={`s-${idx}`} className="border-t animate-pulse">
                      {[...Array(3)].map((__, i) => (
                        <td key={i} className="py-2"><div className="h-3 bg-gray-200 rounded" /></td>
                      ))}
                    </tr>
                  ))
                )}
                {!loading && items.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="py-2">
                      {editingId === p.id ? (
                        <input
                          className="border rounded-lg w-full px-2 py-1"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        />
                      ) : (
                        p.name
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <input
                          className="border rounded-lg w-full px-2 py-1"
                          value={editForm.address}
                          onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                        />
                      ) : (
                        p.address
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <select className="border rounded-lg w-full px-2 py-1" value={editForm.property_type} onChange={(e) => setEditForm({ ...editForm, property_type: e.target.value })}>
                          <option value="apartment">Apartment</option>
                          <option value="house">House</option>
                          <option value="condo">Condo</option>
                          <option value="townhouse">Townhouse</option>
                          <option value="studio">Studio</option>
                        </select>
                      ) : (
                        (p.property_type || '').toString()
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <div className="flex gap-2">
                          <input type="number" min={0} className="border rounded-lg w-20 px-2 py-1" value={editForm.bedrooms} onChange={(e) => setEditForm({ ...editForm, bedrooms: e.target.value })} />
                          <input type="number" min={0} className="border rounded-lg w-20 px-2 py-1" value={editForm.bathrooms} onChange={(e) => setEditForm({ ...editForm, bathrooms: e.target.value })} />
                        </div>
                      ) : (
                        `${p.bedrooms ?? 0} / ${p.bathrooms ?? 0}`
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <input type="number" min={0} className="border rounded-lg w-full px-2 py-1" value={editForm.size_sqft} onChange={(e) => setEditForm({ ...editForm, size_sqft: e.target.value })} />
                      ) : (
                        p.size_sqft ?? 0
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <input type="number" min={0} step="0.01" className="border rounded-lg w-full px-2 py-1" value={editForm.rent_price} onChange={(e) => setEditForm({ ...editForm, rent_price: e.target.value })} />
                      ) : (
                        p.rent_price ?? 0
                      )}
                    </td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={!!editForm.is_available} onChange={(e) => setEditForm({ ...editForm, is_available: e.target.checked })} />
                          <input type="date" className="border rounded-lg px-2 py-1" value={editForm.available_from || ''} onChange={(e) => setEditForm({ ...editForm, available_from: e.target.value })} />
                        </div>
                      ) : (
                        (p.is_available ? 'Yes' : 'No') + (p.available_from ? `, from ${new Date(p.available_from).toLocaleDateString()}` : '')
                      )}
                    </td>
                    <td className="py-2">{p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'}</td>
                    <td className="py-2">
                      {editingId === p.id ? (
                        <div className="flex gap-2">
                          <button
                            className="btn-primary px-3 py-1"
                            disabled={savingEdit}
                            onClick={async () => {
                              if (!editForm.name.trim() || !editForm.address.trim()) {
                                push({ title: 'Validation', description: 'Name and address are required', type: 'warning' });
                                return;
                              }
                              try {
                                setSavingEdit(true);
                                const res = await api.put(`/contracts/properties/${p.id}/`, {
                                  name: editForm.name,
                                  address: editForm.address,
                                  property_type: editForm.property_type,
                                  bedrooms: Number(editForm.bedrooms) || 0,
                                  bathrooms: Number(editForm.bathrooms) || 0,
                                  size_sqft: Number(editForm.size_sqft) || 0,
                                  rent_price: Number(editForm.rent_price) || 0,
                                  is_available: !!editForm.is_available,
                                  available_from: editForm.available_from || null,
                                  description: editForm.description || '',
                                });
                                push({ title: 'Property updated', description: res.data.name, type: 'success' });
                                setEditingId(null);
                                await load();
                              } catch (err) {
                                push({ title: 'Failed to update', description: err.message || 'Error', type: 'error' });
                              } finally {
                                setSavingEdit(false);
                              }
                            }}
                          >
                            {savingEdit ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            className="border rounded-lg px-3 py-1"
                            onClick={() => {
                              setEditingId(null);
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            className="border rounded-lg px-3 py-1"
                            onClick={() => {
                              setEditingId(p.id);
                              setEditForm({
                                name: p.name || '', address: p.address || '', property_type: p.property_type || 'apartment',
                                bedrooms: p.bedrooms ?? 0, bathrooms: p.bathrooms ?? 0, size_sqft: p.size_sqft ?? 0,
                                rent_price: p.rent_price ?? 0, is_available: !!p.is_available, available_from: p.available_from || '',
                                description: p.description || '',
                              });
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="border rounded-lg px-3 py-1 text-red-600"
                            disabled={deletingId === p.id}
                            onClick={async () => {
                              if (!confirm('Delete this property?')) return;
                              try {
                                setDeletingId(p.id);
                                await api.delete(`/contracts/properties/${p.id}/`);
                                push({ title: 'Property deleted', description: p.name, type: 'success' });
                                await load();
                              } catch (err) {
                                push({ title: 'Failed to delete', description: err.message || 'Error', type: 'error' });
                              } finally {
                                setDeletingId(null);
                              }
                            }}
                          >
                            {deletingId === p.id ? 'Deleting…' : 'Delete'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-gray-500">No properties found</td>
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
