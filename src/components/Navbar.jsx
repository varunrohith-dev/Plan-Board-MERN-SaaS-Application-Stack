import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutGrid, CreditCard, Shield, LogOut, User as UserIcon, Sparkles, Layers } from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab, openAuthModal, openBillingModal }) => {
  const { user, logout } = useAuth();

  return (
    <header className="glass-card" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0.85rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(99,102,241,0.4)' }}>
            <Layers style={{ color: '#fff', width: '22px', height: '22px' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              Plan<span className="gradient-text">Board</span>
            </h1>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600, letterSpacing: '0.05em' }}>MERN SaaS</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.85rem', padding: '0.5rem 0.9rem' }}
          >
            <LayoutGrid style={{ width: '16px', height: '16px' }} />
            Dashboard
          </button>

          <button
            onClick={openBillingModal}
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem', padding: '0.5rem 0.9rem' }}
          >
            <CreditCard style={{ width: '16px', height: '16px', color: '#a855f7' }} />
            Plans & Billing
          </button>

          {user && user.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.85rem', padding: '0.5rem 0.9rem', border: '1px solid rgba(245,158,11,0.3)' }}
            >
              <Shield style={{ width: '16px', height: '16px', color: '#fbbf24' }} />
              Admin
            </button>
          )}
        </nav>

        {/* User / Auth Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f8fafc' }}>{user.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end', marginTop: '2px' }}>
                  <span className={`badge ${user.plan === 'pro' ? 'badge-pro' : 'badge-free'}`}>
                    {user.plan === 'pro' ? <Sparkles style={{ width: '10px', height: '10px' }} /> : null}
                    {user.plan.toUpperCase()}
                  </span>
                  {user.role === 'admin' && <span className="badge badge-admin">ADMIN</span>}
                </div>
              </div>

              <button
                onClick={logout}
                title="Logout"
                className="btn btn-secondary"
                style={{ padding: '0.55rem', borderRadius: '8px' }}
              >
                <LogOut style={{ width: '16px', height: '16px', color: 'var(--rose)' }} />
              </button>
            </div>
          ) : (
            <button onClick={openAuthModal} className="btn btn-primary">
              <UserIcon style={{ width: '16px', height: '16px' }} />
              Sign In / Demo Login
            </button>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
