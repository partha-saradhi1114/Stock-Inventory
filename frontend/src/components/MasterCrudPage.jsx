import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ChevronDown, Download, Plus, Search, Trash2, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { apiFetch } from '../lib/api.js';

export default function MasterCrudPage({
  resource,
  title,
  fields = ['name', 'code', 'description'],
  enableImportExport = false,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const fileInputRef = useRef(null);
  const exportMenuRef = useRef(null);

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

  async function load() {
    setLoading(true);
    try {
      const res = await apiFetch(`/master/${resource}?search=${encodeURIComponent(search)}`);
      setItems(res.items || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [resource, search]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiFetch(`/master/${resource}`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      toast.success(`${title} created`);
      setForm({});
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/master/${resource}/${id}`, { method: 'DELETE' });
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  function handleExport(format) {
    const rows = items.map((item) => {
      const row = {};
      fields.forEach((f) => {
        row[f] = item[f] ?? '';
      });
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, title);
    XLSX.writeFile(wb, `${resource}.${format}`, { bookType: format });
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);
      const res = await apiFetch(`/master/${resource}/import`, {
        method: 'POST',
        body: JSON.stringify({ items: rows }),
      });
      toast.success(`Imported ${res.totalProcessed} ${title.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {enableImportExport && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <Upload className="w-4 h-4" />
                Upload Excel/CSV
              </button>
              <div className="relative" ref={exportMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowExportMenu((v) => !v)}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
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
                      className="cursor-pointer w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      Excel (.xlsx)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleExport('csv');
                        setShowExportMenu(false);
                      }}
                      className="cursor-pointer w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      CSV (.csv)
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16422b] text-white text-sm font-medium hover:bg-[#113522]"
          >
            <Plus className="w-4 h-4" />
            Add {title.endsWith('ies') ? `${title.slice(0, -3)}y` : title.slice(0, -1)}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {fields.map((field) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">
                {field}
              </label>
              <input
                type="text"
                required={field === 'name' || field === 'sku'}
                value={form[field] || ''}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
          <div className="md:col-span-3 flex justify-end gap-2">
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
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
              <tr>
                {fields.map((f) => (
                  <th key={f} className="px-4 py-3 font-medium">
                    {f}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={fields.length + 1} className="px-4 py-8 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={fields.length + 1} className="px-4 py-8 text-center text-slate-500">
                    No records found
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    {fields.map((f) => (
                      <td key={f} className="px-4 py-3 text-slate-800">
                        {item[f] || '—'}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(item._id)}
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
    </div>
  );
}
