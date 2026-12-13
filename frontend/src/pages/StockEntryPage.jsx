import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api.js';

export default function StockEntryPage() {
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    branchId: '',
    productId: '',
    docType: 'IN',
    qtyChange: '',
    unitCost: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([apiFetch('/admin/branches'), apiFetch('/master/products?limit=100')])
      .then(([b, p]) => {
        setBranches(b.items || []);
        setProducts(p.items || []);
      })
      .catch((err) => toast.error(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const rawQty = Number(form.qtyChange);
      const signedQty =
        form.docType === 'OUT'
          ? -Math.abs(rawQty)
          : form.docType === 'IN'
            ? Math.abs(rawQty)
            : rawQty;
      const entry = await apiFetch('/stock/entry', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          qtyChange: signedQty,
          unitCost: Number(form.unitCost || 0),
        }),
      });
      const branch = branches.find((b) => b._id === form.branchId);
      const product = products.find((p) => p._id === form.productId);
      toast.success(
        `Posted ${form.docType}: ${form.qtyChange} ${product?.name || 'item'} in ${branch?.name || 'branch'} (${entry.docNumber})`,
      );
      setForm({ branchId: '', productId: '', docType: 'IN', qtyChange: '', unitCost: '', notes: '' });
      window.dispatchEvent(new CustomEvent('agriflow:refresh-alerts', { detail: { forceOpen: true } }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Post Stock Entry</h2>
        <p className="text-sm text-slate-500 mt-1">
          Record an immutable stock movement (In, Out, or Adjustment) for a branch.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Branch</label>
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
            <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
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
            <label className="block text-sm font-medium text-slate-700 mb-1">Document Type</label>
            <select
              value={form.docType}
              onChange={(e) => setForm({ ...form, docType: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="IN">Stock In (IN)</option>
              <option value="OUT">Stock Out (OUT)</option>
              <option value="ADJ">Adjustment (ADJ)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Quantity Change (+/-)
            </label>
            <input
              type="number"
              required
              value={form.qtyChange}
              onChange={(e) => setForm({ ...form, qtyChange: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#16422b] text-white text-sm font-medium hover:bg-[#113522] disabled:opacity-50"
        >
          {submitting ? 'Posting...' : 'Post to Ledger'}
        </button>
      </form>
    </div>
  );
}
