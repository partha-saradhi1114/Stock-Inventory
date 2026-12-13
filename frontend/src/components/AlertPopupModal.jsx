import { AlertTriangle, Clock, PackageX, X } from 'lucide-react';

export default function AlertPopupModal({ open, onClose, expiringBatches = [], lowStockItems = [] }) {
  if (!open) return null;

  const totalAlerts = expiringBatches.length + lowStockItems.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#0e2a1b] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold">Daily Stock &amp; Expiry Alerts</h3>
              <p className="text-xs text-emerald-100/70">
                {totalAlerts} {totalAlerts === 1 ? 'item needs' : 'items need'} your attention today
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-100/70 hover:text-white hover:bg-emerald-900/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-6">
          {/* Expiring within 6 months */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                Expiring Within 6 Months
              </h4>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                {expiringBatches.length}
              </span>
            </div>

            {expiringBatches.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3 border border-slate-100">
                No batches expiring in the next 6 months.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {expiringBatches.map((b) => (
                  <div
                    key={b._id}
                    className="px-4 py-2.5 flex items-center justify-between bg-amber-50/30 hover:bg-amber-50/60"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{b.productName}</p>
                      <p className="text-xs text-slate-500">
                        Batch <span className="font-mono">{b.batchNo}</span> · {b.branchName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {b.daysLeft} days left
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {new Date(b.expiryDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Stock Shortage */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <PackageX className="w-4 h-4 text-rose-600" />
                Product Stock Shortage
              </h4>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                {lowStockItems.length}
              </span>
            </div>

            {lowStockItems.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3 border border-slate-100">
                All stocked products are above their reorder levels.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {lowStockItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-2.5 flex items-center justify-between bg-rose-50/30 hover:bg-rose-50/60"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.productName}</p>
                      <p className="text-xs text-slate-500">
                        SKU <span className="font-mono">{item.sku}</span> · {item.branchName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                        On hand: {item.onHand}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Reorder level: {item.reorderLevel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#16422b] hover:bg-[#113522] text-white text-sm font-medium"
          >
            Got it, remind me tomorrow
          </button>
        </div>
      </div>
    </div>
  );
}
