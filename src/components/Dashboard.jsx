import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectsApi } from '../api';
import { isPlanUnlimited, PERMISSIONS } from '../utils/rbac';
import {
  FolderPlus,
  Search,
  Trash2,
  Sparkles,
  Layers,
  CheckCircle2,
  Clock,
  PauseCircle,
} from 'lucide-react';

const STATUS_OPTIONS = ['All', 'In Progress', 'Completed', 'On Hold'];

const STATUS_STYLES = {
  Completed: {
    badgeClass: 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    Icon: CheckCircle2,
  },
  'On Hold': {
    badgeClass: 'border border-amber-400/35 bg-amber-500/15 text-amber-300',
    Icon: PauseCircle,
  },
  'In Progress': {
    badgeClass: 'border border-cyan-400/35 bg-cyan-500/15 text-cyan-300',
    Icon: Clock,
  },
};

const Dashboard = ({
  openProjectModal,
  openBillingModal,
  refreshTrigger,
  onQuotaSync,
}) => {
  const { user, syncProjectsCount, hasPermission } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [count, setCount] = useState(0);
  const [maxProjects, setMaxProjects] = useState(3);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await projectsApi.list();
      if (data?.success) {
        setProjects(data.projects || []);
        setCount(data.count ?? 0);
        setMaxProjects(data.maxProjects ?? 3);
        syncProjectsCount(data.count ?? 0);
        onQuotaSync?.({ count: data.count ?? 0, maxProjects: data.maxProjects ?? 3 });
      }
    } catch (err) {
      console.error('Fetch projects error:', err);
    } finally {
      setLoading(false);
    }
  }, [syncProjectsCount, onQuotaSync]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects, refreshTrigger, user?.plan]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const { data } = await projectsApi.remove(id);
      if (data?.success) {
        const nextCount = Math.max(0, count - 1);
        setProjects((prev) => prev.filter((p) => p._id !== id));
        setCount(nextCount);
        syncProjectsCount(nextCount);
        onQuotaSync?.({ count: nextCount, maxProjects });
      }
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to delete project');
    }
  };

  const filteredProjects = projects.filter((p) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      p.title?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const isPro = isPlanUnlimited(user);
  const usagePercentage = isPro
    ? 100
    : Math.min(100, Math.round((count / Math.max(1, maxProjects)) * 100));
  const isAtCapacity = !isPro && count >= maxProjects;
  const canDelete = hasPermission(PERMISSIONS.PROJECTS_DELETE);

  return (
    <section aria-label="Project workspace" className="flex flex-col gap-6">
      {/* Plan Capacity Banner */}
      <div className="pb-glass-card pb-glass-glow bg-gradient-to-br from-slate-900/90 to-slate-800/75 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`badge rounded-pill px-2.5 py-1 text-xs font-bold tracking-wider ${
                  isPro
                    ? 'border border-purple-400/40 bg-purple-500/20 text-purple-300'
                    : 'border border-slate-400/30 bg-slate-500/20 text-slate-300'
                }`}
              >
                {isPro && <Sparkles className="me-1 inline h-3 w-3" />}
                {user?.plan?.toUpperCase()} PLAN
              </span>
              <span className="text-sm text-slate-400">Project Allocation</span>
            </div>
            <h2 className="mt-2 mb-0 text-2xl font-extrabold text-white md:text-3xl">
              {isPro
                ? 'Unlimited Project Slots Unlocked'
                : `${count} of ${maxProjects} Active Projects Used`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isPro && (
              <button
                type="button"
                onClick={openBillingModal}
                className="btn pb-btn-pro flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>Upgrade to Pro (Unlimited)</span>
              </button>
            )}

            <button
              type="button"
              onClick={openProjectModal}
              className="btn btn-primary flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 border-0 px-4 py-2.5 text-sm font-semibold shadow-lg shadow-indigo-500/30"
            >
              <FolderPlus className="h-4 w-4" />
              <span>New Project</span>
            </button>
          </div>
        </div>

        {/* Bootstrap Progress Meter for Free Tier */}
        {!isPro && (
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-400">
              <span>Capacity Meter ({count} / {maxProjects})</span>
              <span className={isAtCapacity ? 'text-amber-300' : 'text-slate-400'}>
                {isAtCapacity
                  ? '100% Full (Upgrade required for more)'
                  : `${maxProjects - count} slot(s) remaining`}
              </span>
            </div>
            <div className="progress h-2.5 bg-white/10" role="progressbar" aria-valuenow={usagePercentage} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`progress-bar transition-all duration-300 ${
                  isAtCapacity
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                }`}
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Filter Pills & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul className="nav nav-pills gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 p-1">
          {STATUS_OPTIONS.map((status) => (
            <li key={status} className="nav-item">
              <button
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`nav-link px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'active bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {status}
              </button>
            </li>
          ))}
        </ul>

        <div className="position-relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects..."
            className="form-control border-white/10 bg-slate-900/90 ps-5 py-2 text-sm text-white placeholder:text-slate-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <Layers className="mx-auto h-9 w-9 animate-pulse opacity-40" />
          <p className="mt-3 text-sm">Loading workspace projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="pb-glass-card px-6 py-16 text-center">
          <Layers className="mx-auto mb-3 h-12 w-12 text-slate-500 opacity-40" />
          <h3 className="text-xl font-bold text-white">No Projects Found</h3>
          <p className="mx-auto mt-1 mb-5 max-w-md text-sm text-slate-400">
            {search ? `No projects matching "${search}".` : 'Get started by creating your first project.'}
          </p>
          <button
            type="button"
            onClick={openProjectModal}
            className="btn btn-primary inline-flex items-center gap-2 rounded-lg bg-indigo-600 border-0 px-4 py-2 text-sm font-semibold"
          >
            <FolderPlus className="h-4 w-4" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {filteredProjects.map((project) => {
            const meta = STATUS_STYLES[project.status] || STATUS_STYLES['In Progress'];
            const StatusIcon = meta.Icon;

            return (
              <div key={project._id} className="col-12 col-md-6 col-xl-4">
                <article className="pb-glass-card flex h-full min-h-[200px] flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="m-0 break-words text-lg font-bold text-white">
                        {project.title}
                      </h3>
                      <span
                        className={`badge shrink-0 d-inline-flex align-items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        <span>{project.status}</span>
                      </span>
                    </div>

                    <p className="mb-4 text-sm leading-relaxed text-slate-400">
                      {project.description || 'No description provided for this project.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <time
                      dateTime={project.createdAt}
                      className="text-xs text-slate-500"
                    >
                      Created {new Date(project.createdAt).toLocaleDateString()}
                    </time>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(project._id, project.title)}
                        title="Delete Project"
                        aria-label={`Delete ${project.title}`}
                        className="btn btn-sm btn-outline-danger rounded-lg border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-rose-400 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Dashboard;
