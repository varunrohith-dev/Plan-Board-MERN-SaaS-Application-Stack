import { useState } from 'react';
import { projectsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { canCreateProject, isPlanUnlimited } from '../utils/rbac';
import { X, FolderPlus, AlertTriangle, Sparkles } from 'lucide-react';

const ProjectModal = ({
  isOpen,
  onClose,
  onProjectCreated,
  openBillingModal,
  currentCount,
  maxProjects,
}) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('In Progress');
  const [error, setError] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isUnlimited = isPlanUnlimited(user);
  const allowedToCreate = canCreateProject(user, currentCount, maxProjects);
  const isBlockedByPlan = !isUnlimited && (!allowedToCreate || limitReached);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await projectsApi.create({ title, description, status });
      if (data?.success) {
        setTitle('');
        setDescription('');
        setStatus('In Progress');
        setLimitReached(false);
        onProjectCreated();
        onClose();
      }
    } catch (err) {
      if (err.response?.data?.limitReached) {
        setLimitReached(true);
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.message || 'Failed to create project.');
      }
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
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content pb-modal-panel p-6 text-slate-100">
          {/* Header */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <FolderPlus className="h-5 w-5" />
              </span>
              <div>
                <h2 id="project-modal-title" className="m-0 text-xl font-bold text-white">
                  Create New Project
                </h2>
                <span className="text-xs text-slate-400">
                  {isUnlimited
                    ? 'Pro Plan: Unlimited Projects'
                    : `Free Starter: ${currentCount} / ${maxProjects} Used`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close create project modal"
              className="btn btn-sm btn-outline-secondary rounded-circle border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Plan Limit Warning Banner */}
          {isBlockedByPlan && (
            <div className="alert alert-warning mb-4 flex flex-col gap-2.5 border-amber-400/35 bg-amber-500/10 text-amber-200" role="alert">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>PlanBoard Limit Reached ({currentCount}/{maxProjects} Projects)</span>
              </div>
              <p className="m-0 text-xs leading-relaxed text-amber-100/90">
                Your Free Starter plan allows up to {maxProjects} active projects. Upgrade to Pro to unlock unlimited projects and priority processing.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openBillingModal();
                }}
                className="btn pb-btn-pro btn-sm flex w-full items-center justify-center gap-2 rounded-lg py-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>Upgrade to Pro (Unlimited)</span>
              </button>
            </div>
          )}

          {error && !limitReached && (
            <div className="alert alert-danger border-rose-500/40 bg-rose-500/15 py-2 text-sm text-rose-300" role="alert">
              {error}
            </div>
          )}

          {/* Project Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="project-title" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                Project Title *
              </label>
              <input
                id="project-title"
                type="text"
                required
                disabled={isBlockedByPlan}
                placeholder="e.g. Multi-Tenant SaaS Analytics"
                className="form-control border-white/10 bg-slate-900/90 py-2.5 text-white placeholder:text-slate-500"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="project-description" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                Description (Optional)
              </label>
              <textarea
                id="project-description"
                rows={3}
                disabled={isBlockedByPlan}
                placeholder="Describe scope, milestones, or deliverables..."
                className="form-control border-white/10 bg-slate-900/90 py-2.5 text-white placeholder:text-slate-500"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="project-status" className="form-label text-xs font-semibold uppercase tracking-wider text-slate-400">
                Status
              </label>
              <select
                id="project-status"
                disabled={isBlockedByPlan}
                className="form-select border-white/10 bg-slate-900/90 py-2.5 text-white"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline-secondary w-50 rounded-lg border-white/10 bg-white/5 py-2.5 text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || isBlockedByPlan}
                className="btn btn-primary w-50 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 border-0 py-2.5 font-semibold"
              >
                {loading ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
