import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, TOKEN_STORAGE_KEY } from '../api';
import { hasPermission as checkPermission, hasRole as checkRole } from '../utils/rbac';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setUser(null);
  }, []);

  const fetchMe = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await authApi.me();
      if (data?.success) {
        setUser(data.user);
      }
    } catch (err) {
      console.error('Session verification failed:', err);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [token, fetchMe]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('planboard:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('planboard:unauthorized', handleUnauthorized);
  }, [logout]);

  const persistSession = (data) => {
    if (data?.success && data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    return persistSession(data);
  };

  const register = async (name, email, password) => {
    const { data } = await authApi.register({ name, email, password });
    return persistSession(data);
  };

  const updateUserPlan = (updatedUser) => {
    setUser((prev) => (prev ? { ...prev, ...updatedUser } : updatedUser));
  };

  const syncProjectsCount = useCallback((count) => {
    setUser((prev) => (prev ? { ...prev, projectsCount: count } : prev));
  }, []);

  const hasRole = useCallback((roles) => checkRole(user, roles), [user]);
  const hasPermission = useCallback((permission) => checkPermission(user, permission), [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        fetchMe,
        updateUserPlan,
        syncProjectsCount,
        hasRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
