import React, { useState, useEffect } from 'react';
import api from '../api';
import { Users, FolderKanban, IndianRupee, ShieldCheck, Sparkles, RefreshCw, User } from 'lucide-react';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.users);
      }
    } catch (err) {
      console.error('Fetch admin error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 1rem', color: 'var(--text-muted)' }}>
        <RefreshCw style={{ width: '32px', height: '32px', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '0.75rem' }}>Loading Admin Analytics...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldCheck style={{ width: '28px', height: '28px', color: '#fbbf24' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Admin Platform Control</h2>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Monitor real-time system revenue, user subscriptions, and global project activity
          </p>
        </div>

        <button onClick={fetchAdminData} className="btn btn-secondary">
          <RefreshCw style={{ width: '16px', height: '16px' }} />
          Refresh Stats
        </button>
      </div>

      {/* Metrics Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '0.9rem', borderRadius: '12px', color: 'var(--primary-light)' }}>
              <Users style={{ width: '24px', height: '24px' }} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Users</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>{stats.totalUsers}</h3>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.15)', padding: '0.9rem', borderRadius: '12px', color: '#c084fc' }}>
              <Sparkles style={{ width: '24px', height: '24px' }} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pro Subscriptions</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#c084fc' }}>{stats.proUsers}</h3>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(6, 182, 212, 0.15)', padding: '0.9rem', borderRadius: '12px', color: '#38bdf8' }}>
              <FolderKanban style={{ width: '24px', height: '24px' }} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Projects</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>{stats.totalProjects}</h3>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.9rem', borderRadius: '12px', color: '#34d399' }}>
              <IndianRupee style={{ width: '24px', height: '24px' }} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Revenue</span>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399' }}>₹{stats.totalRevenue}</h3>
            </div>
          </div>

        </div>
      )}

      {/* Users Directory Table */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User style={{ width: '20px', height: '20px', color: 'var(--primary-light)' }} />
          User Management Directory ({users.length})
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)', textAlign: 'left' }}>
                <th style={{ padding: '0.85rem' }}>User Name</th>
                <th style={{ padding: '0.85rem' }}>Email</th>
                <th style={{ padding: '0.85rem' }}>Role</th>
                <th style={{ padding: '0.85rem' }}>Plan Tier</th>
                <th style={{ padding: '0.85rem' }}>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '0.85rem', fontWeight: 600, color: '#fff' }}>{u.name}</td>
                  <td style={{ padding: '0.85rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '0.85rem' }}>
                    {u.role === 'admin' ? (
                      <span className="badge badge-admin">ADMIN</span>
                    ) : (
                      <span style={{ color: 'var(--text-subtle)' }}>User</span>
                    )}
                  </td>
                  <td style={{ padding: '0.85rem' }}>
                    <span className={`badge ${u.plan === 'pro' ? 'badge-pro' : 'badge-free'}`}>
                      {u.plan.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem', color: 'var(--text-subtle)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminPanel;
