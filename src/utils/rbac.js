export const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

export const PLANS = Object.freeze({
  FREE: 'free',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
});

export const PERMISSIONS = Object.freeze({
  PROJECTS_READ: 'projects:read',
  PROJECTS_CREATE: 'projects:create',
  PROJECTS_DELETE: 'projects:delete',
  BILLING_READ: 'billing:read',
  BILLING_MANAGE: 'billing:manage',
  ADMIN_STATS: 'admin:view_stats',
  ADMIN_USERS: 'admin:manage_users',
  ADMIN_AUDIT: 'admin:view_audit',
});

const USER_PERMISSIONS = [
  PERMISSIONS.PROJECTS_READ,
  PERMISSIONS.PROJECTS_CREATE,
  PERMISSIONS.PROJECTS_DELETE,
  PERMISSIONS.BILLING_READ,
  PERMISSIONS.BILLING_MANAGE,
];

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.USER]: USER_PERMISSIONS,
  [ROLES.ADMIN]: [
    ...USER_PERMISSIONS,
    PERMISSIONS.ADMIN_STATS,
    PERMISSIONS.ADMIN_USERS,
    PERMISSIONS.ADMIN_AUDIT,
  ],
});

/**
 * Checks whether the current user possesses at least one of the required roles.
 */
export const hasRole = (user, allowedRoles = []) => {
  if (!user?.role) return false;
  if (allowedRoles.length === 0) return true;
  return allowedRoles.includes(user.role);
};

/**
 * Checks whether the user's role grants a specific RBAC permission.
 */
export const hasPermission = (user, permission) => {
  if (!user?.role || !permission) return false;
  const granted = ROLE_PERMISSIONS[user.role] || [];
  return granted.includes(permission);
};

export const isPlanUnlimited = (user) =>
  user?.plan === PLANS.PRO || user?.plan === PLANS.ENTERPRISE;

export const getMaxProjects = (user, fallback = 3) =>
  isPlanUnlimited(user) ? Infinity : (user?.planLimits?.maxProjects ?? fallback);

export const canCreateProject = (user, currentCount = 0, maxProjects = 3) => {
  if (!hasPermission(user, PERMISSIONS.PROJECTS_CREATE)) return false;
  if (isPlanUnlimited(user)) return true;
  return currentCount < maxProjects;
};
