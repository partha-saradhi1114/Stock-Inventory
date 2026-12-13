import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api.js';

export default function BatchesPage() {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    batchNo: '',
    productId: '',
    branchId: '',
    expiryDate: '',
    mrp: '',
  });

  async function load() {
    try {
      const [b, p, br] = await Promise.all([
        apiFetch('/master/batches?limit=100'),
        apiFetch('/master/products?limit=100'),
        apiFetch('/admin/branches'),
      ]);
      setBatches(b.items || []);
      setProducts(p.items || []);
      setBranches(br.items || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiFetch('/master/batches', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          mrp: Number(form.mrp || 0),
          expiryDate: form.expiryDate || null,
        }),
      });
      toast.success('Batch added');
      setForm({ batchNo: '', productId: '', branchId: '', expiryDate: '', mrp: '' });
      setShowForm(false);
      load();
      window.dispatchEvent(new CustomEvent('agriflow:refresh-alerts', { detail: { forceOpen: true } }));
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/master/batches/${id}`, { method: 'DELETE' });
      toast.success('Batch deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Batches &amp; Expiry</h2>
          <p className="text-sm text-slate-500 mt-1">
            Track product batches and expiry dates across branches.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16422b] text-white text-sm font-medium hover:bg-[#113522]"
        >
          <Plus className="w-4 h-4" />
          Add Batch
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Batch No</label>
            <input
              type="text"
              required
              value={form.batchNo}
              onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Product</label>
            <select
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="">Select product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Branch</label>
            <select
              required
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="">Select branch...</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Expiry Date</label>
            <input
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 uppercase mb-1">MRP</label>
            <input
              type="number"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="flex items-end justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#16422b] text-white text-sm font-medium hover:bg-[#113522]"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Batch No</th>
              <th className="px-4 py-3">Expiry Date</th>
              <th className="px-4 py-3">MRP</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {batches.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No batches found
                </td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{b.batchNo}</td>
                  <td className="px-4 py-3">
                    {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">{b.mrp || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(b._id)}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
