import { useEffect, useState } from 'react';
import { ArrowLeftRight, Building2, Package } from 'lucide-react';
import { apiFetch } from '../lib/api.js';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch('/dashboard/stats').then(setStats).catch(console.error);
  }, []);

  const cards = [
    {
      label: 'Active Products',
      value: stats?.productCount ?? '—',
      icon: Package,
      bg: 'bg-emerald-50 text-[#16422b]',
    },
    {
      label: 'Active Branches',
      value: stats?.branchCount ?? '—',
      icon: Building2,
      bg: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Ledger Entries',
      value: stats?.ledgerCount ?? '—',
      icon: ArrowLeftRight,
      bg: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">
          Live overview of your branches, catalog, and stock movements.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map(({ label, value, icon: Icon, bg }) => (
          <div
            key={label}
            className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-sm transition flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Recent Stock Movements</h3>
          <span className="text-xs text-slate-400">Latest 10 entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-3 font-medium">Doc #</th>
                <th className="px-5 py-3 font-medium">Branch</th>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 text-right font-medium">Qty Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(stats?.recentMovements || []).length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                    No stock movements recorded yet.
                  </td>
                </tr>
              ) : (
                (stats?.recentMovements || []).map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">{m.docNumber}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-[#16422b] border border-emerald-200">
                        {m.branchId?.name || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {m.productId?.name || '—'}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-semibold ${
                        m.qtyChange >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {m.qtyChange > 0 ? `+${m.qtyChange}` : m.qtyChange}
                    </td>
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
