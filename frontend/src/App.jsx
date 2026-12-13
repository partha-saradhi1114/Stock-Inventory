import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';
import MasterCrudPage from './components/MasterCrudPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import LedgerPage from './pages/LedgerPage.jsx';
import StockEntryPage from './pages/StockEntryPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import BatchesPage from './pages/BatchesPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }
  return user ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="stock-entry" element={<StockEntryPage />} />
            <Route path="ledger" element={<LedgerPage />} />
            <Route
              path="products"
              element={
                <MasterCrudPage
                  resource="products"
                  title="Products"
                  fields={['name', 'sku', 'unit', 'reorderLevel']}
                  enableImportExport
                />
              }
            />
            <Route
              path="brands"
              element={<MasterCrudPage resource="brands" title="Brands" />}
            />
            <Route
              path="categories"
              element={<MasterCrudPage resource="categories" title="Categories" />}
            />
            <Route
              path="companies"
              element={
                <MasterCrudPage
                  resource="companies"
                  title="Companies"
                  fields={['name', 'code', 'gstin', 'phone']}
                />
              }
            />
            <Route
              path="suppliers"
              element={
                <MasterCrudPage
                  resource="suppliers"
                  title="Suppliers"
                  fields={['name', 'phone', 'email', 'address']}
                />
              }
            />
            <Route
              path="customers"
              element={
                <MasterCrudPage
                  resource="customers"
                  title="Customers"
                  fields={['name', 'phone', 'email', 'address']}
                />
              }
            />
            <Route path="admin" element={<AdminPage />} />
            <Route path="batches" element={<BatchesPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
