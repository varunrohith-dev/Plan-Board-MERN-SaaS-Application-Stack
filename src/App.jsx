import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import ProjectModal from './components/ProjectModal';
import BillingModal from './components/BillingModal';
import { PERMISSIONS } from './utils/rbac';
import {
  Sparkles,
  ArrowRight,
  Layers,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';

const AppContent = () => {
  const { user, loading, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [isBillingOpen, setIsBillingOpen] = useState(false);
  const [refreshProjectsTrigger, setRefreshProjectsTrigger] = useState(0);
  const [quota, setQuota] = useState({ count: 0, maxProjects: 3 });
  const [toast, setToast] = useState('');

  // Handle Stripe Checkout redirect query params (?status=success|cancelled)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    if (status === 'success') {
      setToast('Upgrade Successful! Welcome to PlanBoard Pro Unlimited.');
      setIsBillingOpen(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (status === 'cancelled') {
      setToast('Checkout session was cancelled.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleQuotaSync = useCallback((nextQuota) => {
    setQuota(nextQuota);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <Layers className="h-12 w-12 animate-pulse text-indigo-400" />
        <h2 className="text-lg font-semibold text-slate-400">Initializing PlanBoard SaaS...</h2>
      </div>
    );
  }

  const showAdminPanel = activeTab === 'admin' && hasPermission(PERMISSIONS.ADMIN_STATS);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Stripe Callback Toast */}
      {toast && (
        <div
          role="status"
          className="alert alert-success m-0 flex items-center justify-center gap-2 rounded-0 border-0 bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-sm font-semibold text-white shadow"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
            className="ms-3 border-0 bg-transparent p-0 text-white/90 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={() => setIsAuthOpen(true)}
        openBillingModal={() => setIsBillingOpen(true)}
      />

      {/* Main Content Area */}
      <main className="container-xl mx-auto flex-1 px-4 py-8 md:py-10">
        {!user ? (
          <section className="mx-auto max-w-4xl py-8 text-center md:py-14">
            <span className="badge rounded-pill mb-4 inline-flex items-center gap-1.5 border border-purple-400/40 bg-purple-500/15 px-3.5 py-2 text-xs font-bold tracking-wider text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              NEXT-GEN PLAN &amp; PROJECT SAAS PLATFORM
            </span>

            <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-white md:text-6xl">
              Manage Projects with <br />
              <span className="pb-gradient-text">Plan-Based Execution &amp; Billing</span>
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
              Built with React, Tailwind CSS, Bootstrap 5, Express REST APIs, JWT RBAC, MongoDB/Mongoose, and MySQL financial audit ledgers.
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="btn btn-primary inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 border-0 px-6 py-3 text-base font-semibold shadow-lg shadow-indigo-500/30"
              >
                <span>Get Started / Quick Demo Login</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsBillingOpen(true)}
                className="btn btn-outline-secondary rounded-xl border-white/15 bg-white/5 px-5 py-3 text-base font-semibold text-slate-100 hover:bg-white/10"
              >
                View Pricing Plans
              </button>
            </div>

            {/* Feature Grid */}
            <div className="row g-4 mt-5 text-left">
              <div className="col-12 col-md-4">
                <article className="pb-glass-card h-full p-5">
                  <Layers className="mb-3 h-7 w-7 text-indigo-400" />
                  <h3 className="text-lg font-bold text-white">Tiered Project Limits</h3>
                  <p className="m-0 text-sm text-slate-400">
                    Free starter accounts support up to 3 active projects. Pro unlocks unlimited capacity.
                  </p>
                </article>
              </div>

              <div className="col-12 col-md-4">
                <article className="pb-glass-card h-full p-5">
                  <Sparkles className="mb-3 h-7 w-7 text-purple-400" />
                  <h3 className="text-lg font-bold text-white">Stripe Billing &amp; Audit</h3>
                  <p className="m-0 text-sm text-slate-400">
                    Stripe Checkout, verified webhooks, 1-click dev simulation, and MySQL financial ledgering.
                  </p>
                </article>
              </div>

              <div className="col-12 col-md-4">
                <article className="pb-glass-card h-full p-5">
                  <ShieldCheck className="mb-3 h-7 w-7 text-amber-400" />
                  <h3 className="text-lg font-bold text-white">RBAC Admin Control</h3>
                  <p className="m-0 text-sm text-slate-400">
                    JWT role-based permissions governing admin metrics, user directories, and audit trails.
                  </p>
                </article>
              </div>
            </div>
          </section>
        ) : showAdminPanel ? (
          <AdminPanel />
        ) : (
          <Dashboard
            openProjectModal={() => setIsProjectOpen(true)}
            openBillingModal={() => setIsBillingOpen(true)}
            refreshTrigger={refreshProjectsTrigger}
            onQuotaSync={handleQuotaSync}
          />
        )}
      </main>

      <footer className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        PlanBoard SaaS &middot; React, Tailwind CSS, Bootstrap 5, Node.js/Express, MongoDB &amp; MySQL
      </footer>

      {/* Modals */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <ProjectModal
        isOpen={isProjectOpen}
        onClose={() => setIsProjectOpen(false)}
        onProjectCreated={() => setRefreshProjectsTrigger((prev) => prev + 1)}
        openBillingModal={() => setIsBillingOpen(true)}
        currentCount={user?.projectsCount ?? quota.count}
        maxProjects={user?.planLimits?.maxProjects ?? quota.maxProjects}
      />

      <BillingModal
        isOpen={isBillingOpen}
        onClose={() => setIsBillingOpen(false)}
        openAuthModal={() => setIsAuthOpen(true)}
      />
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
