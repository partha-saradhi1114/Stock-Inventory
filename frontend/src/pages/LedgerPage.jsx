import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api.js';

export default function LedgerPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/stock/ledger')
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Immutable Stock Ledger</h2>
        <p className="text-sm text-slate-500 mt-1">
          Complete, tamper-proof audit trail of all stock movements across branches.
        </p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Doc #</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3">By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No ledger entries yet
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{row.docNumber}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                      {row.docType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-[#16422b] border border-emerald-200">
                      {row.branchId?.name || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{row.productId?.name || '—'}</td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${
                      row.qtyChange >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {row.qtyChange > 0 ? `+${row.qtyChange}` : row.qtyChange}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{row.createdBy?.name || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
