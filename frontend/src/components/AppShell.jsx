import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  BookOpen,
  ArrowLeftRight,
  Tags,
  Building2,
  Users,
  Truck,
  Shield,
  LogOut,
  Boxes,
  Sprout,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../lib/api.js';
import AlertPopupModal from './AlertPopupModal.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/stock-entry', label: 'Stock Entry', icon: ArrowLeftRight },
  { to: '/ledger', label: 'Stock Ledger', icon: BookOpen },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/batches', label: 'Batches & Expiry', icon: Boxes },
  { to: '/brands', label: 'Brands', icon: Tags },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/admin', label: 'Admin & Roles', icon: Shield },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [alerts, setAlerts] = useState({ expiringBatches: [], lowStockItems: [] });
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => {
    function fetchAlerts(forceOpen = false) {
      apiFetch('/dashboard/alerts')
        .then((data) => {
          setAlerts(data);
          const total = (data.expiringBatches?.length || 0) + (data.lowStockItems?.length || 0);
          const today = new Date().toISOString().slice(0, 10);
          const lastShown = localStorage.getItem('agriflow_alerts_last_shown');
          if (total > 0 && (forceOpen || lastShown !== today)) {
            setShowAlerts(true);
          }
        })
        .catch(() => {});
    }

    fetchAlerts(false);

    function handleRefresh(e) {
      fetchAlerts(Boolean(e?.detail?.forceOpen));
    }
    window.addEventListener('agriflow:refresh-alerts', handleRefresh);
    return () => window.removeEventListener('agriflow:refresh-alerts', handleRefresh);
  }, []);

  function handleCloseAlerts() {
    localStorage.setItem('agriflow_alerts_last_shown', new Date().toISOString().slice(0, 10));
    setShowAlerts(false);
  }

  const totalAlerts = (alerts.expiringBatches?.length || 0) + (alerts.lowStockItems?.length || 0);

  return (
    <div className="min-h-screen flex bg-[#fafaf9]">
      <aside className="w-64 bg-[#0e2a1b] text-emerald-50 flex flex-col shrink-0">
        <div className="p-5 border-b border-emerald-900/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#9ed9a3] text-[#0e2a1b] flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-wide uppercase truncate">Agri Flow</h1>
            <p className="text-[11px] text-emerald-200/60 truncate">Inventory ERP</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-[#16422b] text-white'
                    : 'text-emerald-100/75 hover:bg-emerald-900/50 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowAlerts(true)}
              title="Stock & Expiry Alerts"
              className="relative p-2 rounded-lg text-emerald-100/75 hover:text-white hover:bg-emerald-900/50"
            >
              <Bell className="w-4 h-4" />
              {totalAlerts > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>
            <button
              onClick={logout}
              title="Sign out"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        <div key={location.pathname} className="animate-page-in">
          <Outlet />
        </div>
      </main>

      <AlertPopupModal
        open={showAlerts}
        onClose={handleCloseAlerts}
        expiringBatches={alerts.expiringBatches}
        lowStockItems={alerts.lowStockItems}
      />
    </div>
  );
}
