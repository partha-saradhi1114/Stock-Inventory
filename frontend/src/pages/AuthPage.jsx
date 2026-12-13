import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password);
        toast.success('Account created');
      } else {
        await login(email, password);
        toast.success('Signed in');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#fafaf9]">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0e2a1b] text-white p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#9ed9a3] text-[#0e2a1b] flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="text-sm font-semibold tracking-wider uppercase">
            Sree Raghu Agri Flow
          </span>
        </div>

        <div className="max-w-lg space-y-4">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Stock, purchases and billing for every branch, in one ledger.
          </h1>
          <p className="text-base text-emerald-100/75 leading-relaxed">
            Seeds, fertilizers, crop protection and equipment — tracked by batch, expiry and
            warehouse across Kalakada and Rayachoti.
          </p>
        </div>

        <p className="text-xs text-emerald-100/50">Inventory ERP</p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isRegister ? 'Create an account' : 'Sign in'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isRegister
                ? 'Register a new staff account to get started.'
                : 'Use your staff account to continue.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#16422b]"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#16422b]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-800">Password</label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => toast.info('Contact your administrator to reset your password.')}
                    className="text-xs font-medium text-[#16422b] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#16422b]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#16422b] hover:bg-[#113522] text-white text-sm font-medium transition disabled:opacity-50"
            >
              {submitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <button
              type="button"
              onClick={() => setIsRegister((v) => !v)}
              className="font-semibold text-[#16422b] hover:underline"
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
