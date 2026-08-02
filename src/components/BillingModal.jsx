import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { X, Check, Sparkles, Shield, Zap, Receipt, RefreshCw, AlertCircle } from 'lucide-react';

const BillingModal = ({ isOpen, onClose }) => {
  const { user, updateUserPlan } = useAuth();
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'history'

  useEffect(() => {
    if (isOpen) {
      fetchPlans();
      if (user) fetchHistory();
    }
  }, [isOpen, user]);

  const fetchPlans = async () => {
    try {
      const res = await api.get('/plans');
      if (res.data.success) {
        setPlans(res.data.plans);
      }
    } catch (err) {
      console.error('Fetch plans error:', err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/billing/history');
      if (res.data.success) {
        setHistory(res.data.history);
      }
    } catch (err) {
      console.error('Fetch billing history error:', err);
    }
  };

  const handleSimulateUpgrade = async (targetPlan) => {
    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const res = await api.post('/billing/dev-simulate-upgrade', { targetPlan });
      if (res.data.success) {
        updateUserPlan(res.data.user);
        setActionMessage({
          type: 'success',
          text: `🎉 ${res.data.message}! Your account now has ${targetPlan === 'pro' ? 'Unlimited' : 'Standard'} project access.`,
        });
        fetchHistory();
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.response?.data?.message || 'Upgrade failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleStripeCheckout = async () => {
    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const res = await api.post('/billing/create-checkout-session');
      if (res.data.isDevFallback) {
        // Fallback to instant simulation if real Stripe API secret key is placeholder
        await handleSimulateUpgrade('pro');
      } else if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.response?.data?.message || 'Checkout failed' });
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your Pro subscription? Your account will revert to the Free Starter plan.')) {
      return;
    }

    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const res = await api.post('/billing/cancel-subscription');
      if (res.data.success) {
        updateUserPlan(res.data.user);
        setActionMessage({ type: 'info', text: res.data.message });
        fetchHistory();
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: err.response?.data?.message || 'Cancellation failed' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap style={{ color: '#a855f7', width: '24px', height: '24px' }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Plans & Subscription Billing</h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Current Active Plan: <span className={`badge ${user?.plan === 'pro' ? 'badge-pro' : 'badge-free'}`} style={{ marginLeft: '4px' }}>{user?.plan?.toUpperCase()}</span>
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '3px', borderRadius: '8px', display: 'flex' }}>
              <button
                onClick={() => setActiveTab('plans')}
                className={`btn ${activeTab === 'plans' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: 'none' }}
              >
                Pricing Plans
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: 'none' }}
              >
                Billing History ({history.length})
              </button>
            </div>

            <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%' }}>
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {actionMessage.text && (
          <div
            className={`alert-banner ${
              actionMessage.type === 'error' ? 'alert-warning' : actionMessage.type === 'info' ? 'alert-info' : 'alert-info'
            }`}
            style={{
              backgroundColor: actionMessage.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
              borderColor: actionMessage.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)',
              color: actionMessage.type === 'error' ? '#f87171' : '#34d399',
            }}
          >
            {actionMessage.text}
          </div>
        )}

        {/* Tab 1: Pricing Plans */}
        {activeTab === 'plans' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {plans.map((plan) => {
              const isCurrent = user?.plan === plan.id;
              const isPro = plan.id === 'pro';

              return (
                <div
                  key={plan.id}
                  className="glass-card"
                  style={{
                    padding: '1.75rem',
                    position: 'relative',
                    borderColor: plan.highlighted ? 'var(--primary)' : 'var(--border-color)',
                    background: plan.highlighted ? 'rgba(99, 102, 241, 0.08)' : 'rgba(15, 23, 42, 0.6)',
                  }}
                >
                  {plan.highlighted && (
                    <div style={{ position: 'absolute', top: '-12px', right: '20px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', padding: '2px 10px', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 800, color: '#fff' }}>
                      MOST POPULAR
                    </div>
                  )}

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{plan.name}</h3>
                  <div style={{ margin: '1rem 0' }}>
                    <span style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{plan.currency}{plan.price}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/{plan.billingPeriod}</span>
                  </div>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', minHeight: '40px', marginBottom: '1.25rem' }}>
                    {plan.description}
                  </p>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {plan.features.map((feat, idx) => (
                      <li key={idx} style={{ fontSize: '0.85rem', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Check style={{ width: '16px', height: '16px', color: 'var(--emerald)' }} />
                        {feat}
                      </li>
                    ))}
                  </ul>

                  {isCurrent ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <button className="btn btn-secondary" disabled style={{ width: '100%', opacity: 0.8 }}>
                        Current Active Plan
                      </button>
                      {isPro && (
                        <button
                          onClick={handleCancelSubscription}
                          disabled={loading}
                          className="btn btn-danger"
                          style={{ fontSize: '0.775rem', padding: '0.4rem' }}
                        >
                          Cancel Subscription
                        </button>
                      )}
                    </div>
                  ) : plan.id === 'pro' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <button
                        onClick={handleStripeCheckout}
                        disabled={loading}
                        className="btn btn-pro"
                        style={{ width: '100%' }}
                      >
                        <Sparkles style={{ width: '16px', height: '16px' }} />
                        {loading ? 'Processing...' : 'Upgrade with Stripe'}
                      </button>
                      
                      <button
                        onClick={() => handleSimulateUpgrade('pro')}
                        disabled={loading}
                        className="btn btn-secondary"
                        style={{ width: '100%', fontSize: '0.775rem', padding: '0.4rem' }}
                      >
                        ⚡ 1-Click Dev Instant Upgrade
                      </button>
                    </div>
                  ) : plan.id === 'free' ? (
                    <button
                      onClick={() => handleSimulateUpgrade('free')}
                      disabled={loading}
                      className="btn btn-secondary"
                      style={{ width: '100%' }}
                    >
                      Downgrade to Free
                    </button>
                  ) : (
                    <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => alert('Please contact enterprise sales at enterprise@planboard.com')}>
                      Contact Sales
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Billing History */}
        {activeTab === 'history' && (
          <div>
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                <Receipt style={{ width: '48px', height: '48px', opacity: 0.3, marginBottom: '0.5rem' }} />
                <p>No billing invoice history found yet.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', textAlign: 'left' }}>
                      <th style={{ padding: '0.75rem' }}>Date</th>
                      <th style={{ padding: '0.75rem' }}>Plan</th>
                      <th style={{ padding: '0.75rem' }}>Amount</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                      <th style={{ padding: '0.75rem' }}>Invoice Ref</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '0.75rem' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: '0.75rem' }}><span className="badge badge-pro">{item.plan.toUpperCase()}</span></td>
                        <td style={{ padding: '0.75rem', fontWeight: 700, color: '#fff' }}>₹{item.amount}</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{ color: 'var(--emerald)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            ● {item.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', color: 'var(--text-subtle)', fontFamily: 'monospace' }}>{item.stripeInvoiceId}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default BillingModal;
