import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { apiFetch } from '../lib/api.js';

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    apiFetch('/stock/inventory')
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!showExportMenu) return;
    function handleClickOutside(e) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setShowExportMenu(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setShowExportMenu(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showExportMenu]);

  function handleExport(format) {
    const rows = items.map((row) => ({
      Branch: row.branch?.name || '',
      Product: row.product?.name || '',
      SKU: row.product?.sku || '',
      OnHand: row.onHand ?? 0,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, `inventory_all_branches.${format}`, { bookType: format });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">On-Hand Inventory</h2>
          <p className="text-sm text-slate-500 mt-1">
            Live stock balances aggregated from the immutable ledger across all branches.
          </p>
        </div>
        <div className="relative" ref={exportMenuRef}>
          <button
            type="button"
            onClick={() => setShowExportMenu((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {showExportMenu && (
            <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-20">
              <button
                type="button"
                onClick={() => {
                  handleExport('xlsx');
                  setShowExportMenu(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExport('csv');
                  setShowExportMenu(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                CSV (.csv)
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3 text-right">On Hand</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No stock movements recorded yet
                </td>
              </tr>
            ) : (
              items.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="px-4 py-3">{row.branch?.name || '—'}</td>
                  <td className="px-4 py-3 font-medium">{row.product?.name || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.product?.sku || '—'}</td>
                  <td className="px-4 py-3 text-right font-semibold">{row.onHand}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
