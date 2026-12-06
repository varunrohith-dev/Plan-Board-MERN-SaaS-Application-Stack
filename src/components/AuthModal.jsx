import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Lock, Mail, User, Sparkles, Shield, UserCheck } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    label: 'Free User',
    email: 'user@planboard.com',
    password: 'user123',
    icon: UserCheck,
    accentClass: 'border-white/10 text-slate-200',
    iconClass: 'text-slate-400',
  },
  {
    label: 'Pro User',
    email: 'pro@planboard.com',
    password: 'pro123',
    icon: Sparkles,
    accentClass: 'border-purple-500/35 text-purple-200',
    iconClass: 'text-purple-400',
  },
  {
    label: 'Admin',
    email: 'admin@planboard.com',
    password: 'admin123',
    icon: Shield,
    accentClass: 'border-amber-500/35 text-amber-200',
    iconClass: 'text-amber-400',
  },
];

const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await register(formData.name, formData.email, formData.password);
      } else {
        await login(formData.email, formData.password);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Check your credentials or server status.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (email, password) => {
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show d-block pb-modal-backdrop"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content pb-modal-panel pb-glass-glow p-6 text-slate-100">
          {/* Header */}
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 id="auth-modal-title" className="text-2xl font-bold text-white">
                {isRegister ? 'Create PlanBoard Account' : 'Welcome Back'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {isRegister
                  ? 'Start managing projects with free & pro subscription tiers'
                  : 'Sign in to access your workspace and RBAC permissions'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close authentication modal"
              className="btn btn-sm btn-outline-secondary rounded-circle border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <div className="alert alert-danger border-rose-500/40 bg-rose-500/15 py-2.5 text-sm text-rose-300" role="alert">
              {error}
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="auth-name" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Full Name
                </label>
                <div className="position-relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    placeholder="Jane Doe"
                    className="form-control border-white/10 bg-slate-900/90 ps-5 py-2.5 text-white placeholder:text-slate-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="position-relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  placeholder="you@domain.com"
                  className="form-control border-white/10 bg-slate-900/90 ps-5 py-2.5 text-white placeholder:text-slate-500"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="position-relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="form-control border-white/10 bg-slate-900/90 ps-5 py-2.5 text-white placeholder:text-slate-500"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-100 mt-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 border-0 py-2.5 font-semibold shadow-lg shadow-indigo-500/30"
            >
              {loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {/* Toggle Login / Register */}
          <p className="mt-4 mb-0 text-center text-sm text-slate-400">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError('');
              }}
              className="border-0 bg-transparent p-0 font-semibold text-indigo-400 hover:text-indigo-300"
            >
              {isRegister ? 'Sign In' : 'Register Now'}
            </button>
          </p>

          {/* Quick Demo Access */}
          <div className="relative my-5 text-center">
            <hr className="border-white/10" />
            <span className="relative -top-3 bg-slate-900 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              Quick Demo Access
            </span>
          </div>

          <div className="row g-2">
            {DEMO_ACCOUNTS.map(({ label, email, password, icon: Icon, accentClass, iconClass }) => (
              <div key={email} className="col-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickDemo(email, password)}
                  className={`btn btn-sm w-100 flex flex-col items-center justify-center gap-1 rounded-lg bg-white/5 py-2.5 text-xs font-semibold transition hover:bg-white/10 ${accentClass}`}
                >
                  <Icon className={`h-4 w-4 ${iconClass}`} />
                  <span>{label}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
