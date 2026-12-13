import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api.js';

export default function AdminPage() {
  const [branches, setBranches] = useState([]);
  const [branchForm, setBranchForm] = useState({ name: '', code: '', address: '' });

  async function load() {
    try {
      const res = await apiFetch('/admin/branches');
      setBranches(res.items || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addBranch(e) {
    e.preventDefault();
    try {
      await apiFetch('/admin/branches', {
        method: 'POST',
        body: JSON.stringify(branchForm),
      });
      toast.success('Branch created');
      setBranchForm({ name: '', code: '', address: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admin &amp; Branches</h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your organization branches and warehouse locations.
        </p>
      </div>

      <form
        onSubmit={addBranch}
        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Name</label>
          <input
            type="text"
            required
            value={branchForm.name}
            onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Code</label>
          <input
            type="text"
            required
            value={branchForm.code}
            onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Address</label>
          <input
            type="text"
            value={branchForm.address}
            onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#16422b] text-white text-sm font-medium hover:bg-[#113522]"
        >
          Add Branch
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {branches.map((b) => (
              <tr key={b._id}>
                <td className="px-4 py-3 font-mono text-xs">{b.code}</td>
                <td className="px-4 py-3 font-medium">{b.name}</td>
                <td className="px-4 py-3 text-slate-600">{b.address || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
