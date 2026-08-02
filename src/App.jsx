import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import ProjectModal from './components/ProjectModal';
import BillingModal from './components/BillingModal';
import { Sparkles, ArrowRight, Layers, ShieldCheck, CheckCircle2 } from 'lucide-react';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [isBillingOpen, setIsBillingOpen] = useState(false);
  const [refreshProjectsTrigger, setRefreshProjectsTrigger] = useState(0);
  const [toast, setToast] = useState('');

  // Check URL parameters for Stripe checkout success callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('status') === 'success') {
      setToast('🎉 Upgrade Successful! Welcome to PlanBoard Pro Unlimited.');
      setIsBillingOpen(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('status') === 'cancelled') {
      setToast('Checkout session was cancelled.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <Layers style={{ width: '48px', height: '48px', color: 'var(--primary)', animation: 'pulse 1.5s infinite' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-muted)' }}>Initializing PlanBoard SaaS...</h2>
      </div>
    );
  }

  return (
    <div className="app-container">
      
      {/* Toast Notification */}
      {toast && (
        <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', padding: '0.85rem 1.5rem', textAlign: 'center', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(16,185,129,0.3)' }}>
          <CheckCircle2 style={{ width: '18px', height: '18px' }} />
          {toast}
          <button onClick={() => setToast('')} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', marginLeft: '1rem', fontWeight: 800 }}>✕</button>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={() => setIsAuthOpen(true)}
        openBillingModal={() => setIsBillingOpen(true)}
      />

      {/* Main Container */}
      <main className="main-content">
        {!user ? (
          /* Landing Hero view for unauthenticated visitors */
          <div style={{ textAlign: 'center', padding: '4rem 1rem 6rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
            <div className="badge badge-pro" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              <Sparkles style={{ width: '14px', height: '14px' }} />
              NEXT-GEN PLAN & PROJECT SAAS PLATFORM
            </div>

            <h1 style={{ fontSize: '3.2rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem' }}>
              Manage Projects with <br />
              <span className="gradient-text">Plan-Based Execution & Billing</span>
            </h1>

            <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2.5rem' }}>
              PlanBoard brings full MERN SaaS functionality with Stripe payment integrations, tiered project limit enforcement, and real-time admin metrics.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button onClick={() => setIsAuthOpen(true)} className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}>
                Get Started / Quick Demo Login
                <ArrowRight style={{ width: '18px', height: '18px' }} />
              </button>

              <button onClick={() => setIsBillingOpen(true)} className="btn btn-secondary" style={{ padding: '0.85rem 1.75rem', fontSize: '1rem' }}>
                View Pricing Plans
              </button>
            </div>

            {/* Feature Highlights Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginTop: '4rem', textAlign: 'left' }}>
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <Layers style={{ width: '28px', height: '28px', color: 'var(--primary-light)', marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Tiered Project Limits</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Free starter users get up to 3 projects. Pro tier unlocks unlimited capacity.</p>
              </div>

              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <Sparkles style={{ width: '28px', height: '28px', color: '#c084fc', marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Stripe Billing</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Automated Stripe checkout, webhooks, and 1-click dev upgrade simulation.</p>
              </div>

              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <ShieldCheck style={{ width: '28px', height: '28px', color: '#fbbf24', marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem' }}>Admin Control</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Comprehensive admin overview for user growth, active plans, and revenue totals.</p>
              </div>
            </div>
          </div>
        ) : activeTab === 'admin' && user.role === 'admin' ? (
          <AdminPanel />
        ) : (
          <Dashboard
            openProjectModal={() => setIsProjectOpen(true)}
            openBillingModal={() => setIsBillingOpen(true)}
            refreshTrigger={refreshProjectsTrigger}
          />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <ProjectModal
        isOpen={isProjectOpen}
        onClose={() => setIsProjectOpen(false)}
        onProjectCreated={() => setRefreshProjectsTrigger((prev) => prev + 1)}
        openBillingModal={() => setIsBillingOpen(true)}
        currentCount={user?.projectsCount || 0}
        maxProjects={user?.planLimits?.maxProjects || 3}
        userPlan={user?.plan || 'free'}
      />

      <BillingModal
        isOpen={isBillingOpen}
        onClose={() => setIsBillingOpen(false)}
      />

    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
