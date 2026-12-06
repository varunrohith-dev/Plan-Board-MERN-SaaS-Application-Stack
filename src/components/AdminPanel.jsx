import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { PERMISSIONS, PLANS, ROLES } from '../utils/rbac';
import {
  Users,
  FolderKanban,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  User,
  Database,
  Lock,
} from 'lucide-react';

const AdminPanel = () => {
  const { hasPermission } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const canViewAdmin = hasPermission(PERMISSIONS.ADMIN_STATS);

  const fetchAdminData = useCallback(async () => {
    if (!canViewAdmin) return;

    try {
      setLoading(true);
      const [statsRes, usersRes, auditRes] = await Promise.all([
        adminApi.stats(),
        adminApi.users(),
        adminApi.auditLogs().catch(() => ({ data: { success: false, logs: [] } })),
      ]);

      if (statsRes.data?.success) {
        setStats(statsRes.data.stats);
      }
      if (usersRes.data?.success) {
        setUsers(usersRes.data.users || []);
      }
      if (auditRes.data?.success) {
        setAuditLogs(auditRes.data.logs || []);
      }
    } catch (err) {
      console.error('Fetch admin data error:', err);
    } finally {
      setLoading(false);
    }
  }, [canViewAdmin]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  if (!canViewAdmin) {
    return (
      <div className="alert alert-danger flex items-center gap-3 border-rose-500/40 bg-rose-500/15 p-4 text-rose-200" role="alert">
        <Lock className="h-5 w-5 shrink-0" />
        <div>
          <strong className="block">Access Denied (RBAC)</strong>
          <span className="text-sm">Administrator privileges are required to view platform analytics.</span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <RefreshCw className="mx-auto h-8 w-8 animate-spin" />
        <p className="mt-3 text-sm">Loading Admin Analytics...</p>
      </div>
    );
  }

  const statCards = stats
    ? [
        {
          label: 'Total Users',
          value: stats.totalUsers,
          icon: Users,
          badgeBg: 'bg-indigo-500/15 text-indigo-400',
          valueClass: 'text-white',
        },
        {
          label: 'Pro Subscriptions',
          value: stats.proUsers,
          icon: Sparkles,
          badgeBg: 'bg-purple-500/15 text-purple-400',
          valueClass: 'text-purple-300',
        },
        {
          label: 'Total Projects',
          value: stats.totalProjects,
          icon: FolderKanban,
          badgeBg: 'bg-cyan-500/15 text-cyan-400',
          valueClass: 'text-white',
        },
        {
          label: 'Total Revenue',
          value: `₹${stats.totalRevenue}`,
          icon: IndianRupee,
          badgeBg: 'bg-emerald-500/15 text-emerald-400',
          valueClass: 'text-emerald-400',
        },
      ]
    : [];

  return (
    <section aria-label="Admin platform control" className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-7 w-7 text-amber-400" />
            <h2 className="m-0 text-2xl font-extrabold text-white md:text-3xl">
              Admin Platform Control
            </h2>
          </div>
          <p className="mt-1 mb-0 text-sm text-slate-400">
            Monitor real-time system revenue, user subscriptions, RBAC roles, and global project activity
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          className="btn btn-outline-secondary flex items-center gap-2 rounded-lg border-white/15 bg-white/5 px-3.5 py-2 text-sm text-slate-200 hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* KPI Cards */}
      {statCards.length > 0 && (
        <div className="row g-4">
          {statCards.map(({ label, value, icon: Icon, badgeBg, valueClass }) => (
            <div key={label} className="col-12 col-sm-6 col-xl-3">
              <div className="pb-glass-card flex items-center gap-4 p-5">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${badgeBg}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </span>
                  <h3 className={`m-0 mt-0.5 text-2xl font-extrabold ${valueClass}`}>{value}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* User Directory */}
      <div className="pb-glass-card p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
          <User className="h-5 w-5 text-indigo-400" />
          <span>User Management Directory ({users.length})</span>
        </h3>

        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle mb-0 text-sm">
            <thead>
              <tr className="border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th scope="col">User Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Plan Tier</th>
                <th scope="col">Joined Date</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id || u.id} className="border-white/5">
                  <td className="fw-semibold text-white">{u.name}</td>
                  <td className="text-slate-400">{u.email}</td>
                  <td>
                    {u.role === ROLES.ADMIN ? (
                      <span className="badge rounded-pill border border-amber-400/35 bg-amber-500/15 text-amber-300">
                        ADMIN
                      </span>
                    ) : (
                      <span className="text-slate-400">User</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge rounded-pill ${
                        u.plan === PLANS.PRO
                          ? 'border border-purple-400/40 bg-purple-500/20 text-purple-300'
                          : 'border border-slate-400/30 bg-slate-500/20 text-slate-300'
                      }`}
                    >
                      {u.plan?.toUpperCase()}
                    </span>
                  </td>
                  <td className="text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MySQL Financial & Audit Ledger (when /api/admin/audit-logs is active) */}
      {auditLogs.length > 0 && (
        <div className="pb-glass-card p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
            <Database className="h-5 w-5 text-emerald-400" />
            <span>Financial &amp; Audit Ledger (MySQL)</span>
          </h3>

          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0 text-sm">
              <thead>
                <tr className="border-white/10 text-xs uppercase tracking-wider text-slate-400">
                  <th scope="col">Timestamp</th>
                  <th scope="col">Event</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Reference</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-white/5">
                    <td className="text-slate-400">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="fw-semibold text-white">{log.action}</td>
                    <td className="text-slate-300">{log.actorEmail}</td>
                    <td className="text-emerald-400">{log.amount != null ? `₹${log.amount}` : '—'}</td>
                    <td className="font-monospace text-xs text-slate-400">{log.referenceId || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminPanel;
