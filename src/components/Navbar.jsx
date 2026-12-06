import { useAuth } from '../context/AuthContext';
import { PERMISSIONS, PLANS, ROLES } from '../utils/rbac';
import {
  LayoutGrid,
  CreditCard,
  Shield,
  LogOut,
  User as UserIcon,
  Sparkles,
  Layers,
} from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab, openAuthModal, openBillingModal }) => {
  const { user, logout, hasPermission } = useAuth();
  const canAccessAdmin = hasPermission(PERMISSIONS.ADMIN_STATS);
  const isPro = user?.plan === PLANS.PRO || user?.plan === PLANS.ENTERPRISE;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="container-xl mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 border-0 bg-transparent p-0 text-left focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
            <Layers className="h-5 w-5 text-white" />
          </span>
          <span>
            <span className="block text-lg font-extrabold tracking-tight text-white">
              Plan<span className="pb-gradient-text">Board</span>
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              MERN + MySQL SaaS
            </span>
          </span>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`btn btn-sm flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
              activeTab === 'dashboard'
                ? 'btn-primary bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/25'
                : 'btn-outline-secondary border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={openBillingModal}
            className="btn btn-sm btn-outline-secondary flex items-center gap-2 rounded-lg border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <CreditCard className="h-4 w-4 text-purple-400" />
            <span>Plans &amp; Billing</span>
          </button>

          {canAccessAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`btn btn-sm flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                activeTab === 'admin'
                  ? 'btn-warning text-slate-950 shadow-md shadow-amber-500/25'
                  : 'btn-outline-warning border-amber-400/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        {/* User Profile & RBAC Badges */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-semibold text-slate-100">{user.name}</div>
                <div className="mt-0.5 flex items-center justify-end gap-1.5">
                  <span
                    className={`badge rounded-pill px-2 py-1 text-[10px] font-bold tracking-wider ${
                      isPro
                        ? 'border border-purple-400/40 bg-purple-500/20 text-purple-300'
                        : 'border border-slate-400/30 bg-slate-500/20 text-slate-300'
                    }`}
                  >
                    {isPro && <Sparkles className="me-1 inline h-2.5 w-2.5" />}
                    {user.plan?.toUpperCase()}
                  </span>
                  {user.role === ROLES.ADMIN && (
                    <span className="badge rounded-pill border border-amber-400/35 bg-amber-500/15 px-2 py-1 text-[10px] font-bold tracking-wider text-amber-300">
                      ADMIN
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="btn btn-sm btn-outline-danger flex items-center justify-center rounded-lg border-rose-500/30 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="btn btn-primary btn-sm flex items-center gap-2 rounded-lg bg-indigo-600 border-indigo-500 px-3.5 py-2 text-sm font-semibold shadow-md shadow-indigo-500/25"
            >
              <UserIcon className="h-4 w-4" />
              <span>Sign In / Demo Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
