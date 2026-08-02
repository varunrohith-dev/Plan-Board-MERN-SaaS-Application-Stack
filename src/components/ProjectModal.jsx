import React, { useState } from 'react';
import api from '../api';
import { X, FolderPlus, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

const ProjectModal = ({ isOpen, onClose, onProjectCreated, openBillingModal, currentCount, maxProjects, userPlan }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('In Progress');
  const [error, setError] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isFreePlanAndLimited = userPlan === 'free' && currentCount >= maxProjects;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/projects', { title, description, status });
      if (res.data.success) {
        setTitle('');
        setDescription('');
        setStatus('In Progress');
        onProjectCreated();
        onClose();
      }
    } catch (err) {
      if (err.response?.data?.limitReached) {
        setLimitReached(true);
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.message || 'Failed to create project');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: 'rgba(99,102,241,0.15)', padding: '0.5rem', borderRadius: '10px', color: 'var(--primary-light)' }}>
              <FolderPlus style={{ width: '22px', height: '22px' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Create New Project</h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {userPlan === 'pro' ? 'Pro Plan: Unlimited Projects' : `Free Starter: ${currentCount}/${maxProjects} Used`}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '0.4rem', borderRadius: '50%' }}>
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Plan Limit Error Warning Banner */}
        {(isFreePlanAndLimited || limitReached) && (
          <div className="alert-banner alert-warning" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <AlertTriangle style={{ width: '18px', height: '18px', color: '#fbbf24' }} />
              Plan Board Limit Reached ({currentCount}/{maxProjects} Projects)
            </div>
            <p style={{ fontSize: '0.85rem', color: '#fef08a' }}>
              Your Free Starter plan allows a maximum of 3 projects. Upgrade to Pro for unlimited project creation, priority processing, and analytics!
            </p>
            <button
              onClick={() => { onClose(); openBillingModal(); }}
              className="btn btn-pro"
              style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem' }}
            >
              <Sparkles style={{ width: '16px', height: '16px' }} />
              Upgrade to Pro (Unlimited)
            </button>
          </div>
        )}

        {error && !limitReached && (
          <div className="alert-banner alert-warning" style={{ color: '#f87171', backgroundColor: 'rgba(239,68,68,0.15)' }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input
              type="text"
              required
              disabled={isFreePlanAndLimited}
              placeholder="e.g. Next.js SaaS Dashboard UI"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description (Optional)</label>
            <textarea
              rows={3}
              disabled={isFreePlanAndLimited}
              placeholder="Describe the scope, objectives, or milestones..."
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              disabled={isFreePlanAndLimited}
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isFreePlanAndLimited}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ProjectModal;
