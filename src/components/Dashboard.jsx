import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { FolderPlus, Search, Filter, Trash2, Sparkles, AlertCircle, Layers, CheckCircle2, Clock, PauseCircle, ArrowUpRight } from 'lucide-react';

const Dashboard = ({ openProjectModal, openBillingModal, refreshTrigger }) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [count, setCount] = useState(0);
  const [maxProjects, setMaxProjects] = useState(3);

  useEffect(() => {
    fetchProjects();
  }, [refreshTrigger, user]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/projects');
      if (res.data.success) {
        setProjects(res.data.projects);
        setCount(res.data.count);
        setMaxProjects(res.data.maxProjects);
      }
    } catch (err) {
      console.error('Fetch projects error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await api.delete(`/projects/${id}`);
      if (res.data.success) {
        setProjects(projects.filter((p) => p._id !== id));
        setCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete project');
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
                          p.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const isPro = user?.plan === 'pro';
  const usagePercentage = isPro ? 10 : Math.min(100, Math.round((count / maxProjects) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Usage & Hero Banner */}
      <div className="glass-card glass-card-glow" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.8) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className={`badge ${isPro ? 'badge-pro' : 'badge-free'}`}>
                {isPro ? <Sparkles style={{ width: '12px', height: '12px' }} /> : null}
                {user?.plan?.toUpperCase()} PLAN
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Project Allocation</span>
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.4rem' }}>
              {isPro ? 'Unlimited Project Slots Unlocked' : `${count} of ${maxProjects} Active Projects Used`}
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {!isPro && (
              <button onClick={openBillingModal} className="btn btn-pro">
                <Sparkles style={{ width: '16px', height: '16px' }} />
                Upgrade to Pro (Unlimited)
              </button>
            )}

            <button onClick={openProjectModal} className="btn btn-primary">
              <FolderPlus style={{ width: '18px', height: '18px' }} />
              + Create New Project
            </button>
          </div>
        </div>

        {/* Progress Bar for Free Plan */}
        {!isPro && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 600 }}>
              <span>Capacity Meter ({count}/${maxProjects})</span>
              <span>{count >= maxProjects ? '100% Full (Upgrade required for more)' : `${maxProjects - count} slot(s) remaining`}</span>
            </div>
            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${usagePercentage}%`,
                  background: count >= maxProjects ? 'linear-gradient(90deg, #f59e0b, #ef4444)' : undefined,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(15,23,42,0.6)', padding: '4px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
          {['All', 'In Progress', 'Completed', 'On Hold'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`btn ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.825rem', border: 'none' }}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Search projects..."
            className="form-input"
            style={{ paddingLeft: '2.4rem', fontSize: '0.875rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

      </div>

      {/* Projects Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
          <Layers style={{ width: '36px', height: '36px', opacity: 0.4, animation: 'pulse 1.5s infinite' }} />
          <p style={{ marginTop: '0.75rem' }}>Loading workspace projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <Layers style={{ width: '48px', height: '48px', opacity: 0.3, margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Projects Found</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
            {search ? `No projects matching "${search}"` : 'Get started by creating your first project!'}
          </p>
          <button onClick={openProjectModal} className="btn btn-primary">
            <FolderPlus style={{ width: '18px', height: '18px' }} />
            Create Project
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {filteredProjects.map((project) => (
            <div key={project._id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '200px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', wordBreak: 'break-word' }}>
                    {project.title}
                  </h3>
                  <span
                    className={`status-badge ${
                      project.status === 'Completed'
                        ? 'status-completed'
                        : project.status === 'On Hold'
                        ? 'status-on-hold'
                        : 'status-in-progress'
                    }`}
                  >
                    {project.status === 'Completed' ? (
                      <CheckCircle2 style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px' }} />
                    ) : project.status === 'On Hold' ? (
                      <PauseCircle style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px' }} />
                    ) : (
                      <Clock style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px' }} />
                    )}
                    {project.status}
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                  {project.description || 'No description provided for this project.'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </span>

                <button
                  onClick={() => handleDelete(project._id, project.title)}
                  className="btn btn-danger"
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}
                  title="Delete Project"
                >
                  <Trash2 style={{ width: '14px', height: '14px' }} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Dashboard;
