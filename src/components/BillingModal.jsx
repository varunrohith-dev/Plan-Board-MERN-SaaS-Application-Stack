import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { billingApi, plansApi } from '../api';
import { PLANS } from '../utils/rbac';
import { X, Check, Sparkles, Zap, Receipt } from 'lucide-react';

const BillingModal = ({ isOpen, onClose, openAuthModal }) => {
  const { user, updateUserPlan } = useAuth();
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('plans');

  const fetchPlans = useCallback(async () => {
    try {
      const { data } = await plansApi.list();
      if (data?.success) {
        setPlans(data.plans || []);
      }
    } catch (err) {
      console.error('Fetch plans error:', err);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await billingApi.history();
      if (data?.success) {
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error('Fetch billing history error:', err);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActionMessage({ type: '', text: '' });
      fetchPlans();
      if (user) {
        fetchHistory();
      } else {
        setHistory([]);
      }
    }
  }, [isOpen, user, fetchPlans, fetchHistory]);

  if (!isOpen) return null;

  const ensureAuthenticated = () => {
    if (user) return true;
    setActionMessage({
      type: 'error',
      text: 'Please sign in first to manage subscriptions or run billing upgrades.',
    });
    return false;
  };

  const handleSimulateUpgrade = async (targetPlan) => {
    if (!ensureAuthenticated()) return;
    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { data } = await billingApi.simulateUpgrade(targetPlan);
      if (data?.success) {
        updateUserPlan(data.user);
        setActionMessage({
          type: 'success',
          text: `${data.message}! Your account now has ${targetPlan === PLANS.PRO ? 'Unlimited' : 'Free Starter'} project access.`,
        });
        fetchHistory();
      }
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.response?.data?.message || 'Plan update failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStripeCheckout = async () => {
    if (!ensureAuthenticated()) return;
    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { data } = await billingApi.createCheckoutSession();
      if (data?.isDevFallback) {
        await handleSimulateUpgrade(PLANS.PRO);
      } else if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.response?.data?.message || 'Stripe checkout initialization failed.',
      });
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!ensureAuthenticated()) return;
    if (
      !window.confirm(
        'Are you sure you want to cancel your Pro subscription? Your account will revert to the Free Starter plan.'
      )
    ) {
      return;
    }

    setLoading(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { data } = await billingApi.cancelSubscription();
      if (data?.success) {
        updateUserPlan(data.user);
        setActionMessage({ type: 'info', text: data.message });
        fetchHistory();
      }
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.response?.data?.message || 'Cancellation failed.',
      });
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
      aria-labelledby="billing-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content pb-modal-panel p-6 text-slate-100">
          {/* Header */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="h-6 w-6 text-purple-400" />
                <h2 id="billing-modal-title" className="m-0 text-2xl font-extrabold text-white">
                  Plans &amp; Subscription Billing
                </h2>
              </div>
              <p className="mt-1 mb-0 text-sm text-slate-400">
                {user ? (
                  <>
                    Current Active Plan:{' '}
                    <span
                      className={`badge rounded-pill ms-1 ${
                        user.plan === PLANS.PRO
                          ? 'border border-purple-400/40 bg-purple-500/20 text-purple-300'
                          : 'border border-slate-400/30 bg-slate-500/20 text-slate-300'
                      }`}
                    >
                      {user.plan?.toUpperCase()}
                    </span>
                  </>
                ) : (
                  'Compare Free, Pro, and Enterprise tiers'
                )}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ul className="nav nav-pills rounded-lg border border-white/10 bg-white/5 p-1">
                <li className="nav-item">
                  <button
                    type="button"
                    onClick={() => setActiveTab('plans')}
                    className={`nav-link px-3 py-1.5 text-xs font-semibold ${
                      activeTab === 'plans' ? 'active bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    Pricing Plans
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`nav-link px-3 py-1.5 text-xs font-semibold ${
                      activeTab === 'history' ? 'active bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    Billing History ({history.length})
                  </button>
                </li>
              </ul>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close billing modal"
                className="btn btn-sm btn-outline-secondary rounded-circle border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Action Alert */}
          {actionMessage.text && (
            <div
              role="alert"
              className={`alert mb-4 flex flex-wrap items-center justify-between gap-2 text-sm ${
                actionMessage.type === 'error'
                  ? 'alert-danger border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : 'alert-success border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <span>{actionMessage.text}</span>
              {!user && openAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal();
                  }}
                  className="btn btn-sm btn-light fw-semibold"
                >
                  Sign In Now
                </button>
              )}
            </div>
          )}

          {/* Tab 1: Pricing Plans */}
          {activeTab === 'plans' && (
            <div className="row g-4">
              {plans.map((plan) => {
                const isCurrent = user?.plan === plan.id;
                const isProPlan = plan.id === PLANS.PRO;

                return (
                  <div key={plan.id} className="col-12 col-md-4">
                    <div
                      className={`pb-glass-card relative flex h-full flex-col justify-between p-6 ${
                        plan.highlighted
                          ? 'border-indigo-500/60 bg-indigo-500/10'
                          : 'bg-slate-900/70'
                      }`}
                    >
                      {plan.highlighted && (
                        <span className="badge rounded-pill position-absolute -top-3 right-5 bg-gradient-to-r from-pink-500 to-violet-600 px-3 py-1 text-[10px] font-extrabold tracking-wider text-white shadow">
                          MOST POPULAR
                        </span>
                      )}

                      <div>
                        <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                        <div className="my-3">
                          <span className="text-3xl font-extrabold text-white">
                            {plan.currency}
                            {plan.price}
                          </span>
                          <span className="text-sm text-slate-400">/{plan.billingPeriod}</span>
                        </div>
                        <p className="min-h-[40px] text-xs leading-relaxed text-slate-400">
                          {plan.description}
                        </p>

                        <ul className="mb-6 list-none space-y-2 p-0">
                          {(plan.features || []).map((feat, idx) => (
                            <li key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        {isCurrent ? (
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              disabled
                              className="btn btn-outline-secondary w-100 border-white/15 bg-white/5 text-slate-300 opacity-75"
                            >
                              Current Active Plan
                            </button>
                            {isProPlan && (
                              <button
                                type="button"
                                onClick={handleCancelSubscription}
                                disabled={loading}
                                className="btn btn-sm btn-outline-danger w-100 border-rose-500/35 bg-rose-500/10 text-rose-300"
                              >
                                Cancel Subscription
                              </button>
                            )}
                          </div>
                        ) : isProPlan ? (
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={handleStripeCheckout}
                              disabled={loading}
                              className="btn pb-btn-pro flex w-100 items-center justify-center gap-2 rounded-lg py-2"
                            >
                              <Sparkles className="h-4 w-4" />
                              <span>{loading ? 'Processing...' : 'Upgrade with Stripe'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSimulateUpgrade(PLANS.PRO)}
                              disabled={loading}
                              className="btn btn-sm btn-outline-secondary w-100 border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                            >
                              1-Click Dev Instant Upgrade
                            </button>
                          </div>
                        ) : plan.id === PLANS.FREE ? (
                          <button
                            type="button"
                            onClick={() => handleSimulateUpgrade(PLANS.FREE)}
                            disabled={loading}
                            className="btn btn-outline-secondary w-100 border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                          >
                            Downgrade to Free
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline-secondary w-100 border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                            onClick={() =>
                              window.alert('Please contact enterprise sales at enterprise@planboard.com')
                            }
                          >
                            Contact Sales
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 2: Billing History */}
          {activeTab === 'history' && (
            <div>
              {history.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Receipt className="mx-auto mb-2 h-11 w-11 opacity-30" />
                  <p className="m-0 text-sm">No billing invoice history found yet.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover align-middle mb-0 text-sm">
                    <thead>
                      <tr className="border-white/10 text-xs uppercase tracking-wider text-slate-400">
                        <th scope="col">Date</th>
                        <th scope="col">Plan</th>
                        <th scope="col">Amount</th>
                        <th scope="col">Status</th>
                        <th scope="col">Invoice Ref</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item) => (
                        <tr key={item._id || item.id} className="border-white/5">
                          <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className="badge rounded-pill border border-purple-400/40 bg-purple-500/20 text-purple-300">
                              {item.plan?.toUpperCase()}
                            </span>
                          </td>
                          <td className="fw-bold text-white">₹{item.amount}</td>
                          <td>
                            <span className="fw-semibold text-emerald-400">
                              ● {item.status}
                            </span>
                          </td>
                          <td className="font-monospace text-xs text-slate-400">
                            {item.stripeInvoiceId}
                          </td>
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
    </div>
  );
};

export default BillingModal;
