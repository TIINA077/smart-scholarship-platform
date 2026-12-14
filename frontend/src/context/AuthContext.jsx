import { createContext, useState, useEffect, useCallback } from 'react';
import { authAPI, getStoredToken } from '../services/api';

export const AuthContext = createContext(null);

const readStoredUser = () => {
  const raw = localStorage.getItem('ss_user') || sessionStorage.getItem('ss_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const persistSession = (token, userData, remember = true) => {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    sessionStorage.removeItem('ss_token');
    sessionStorage.removeItem('ss_user');

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('ss_token', token);
    storage.setItem('ss_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    sessionStorage.removeItem('ss_token');
    sessionStorage.removeItem('ss_user');
    setUser(null);
    setProfile(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
      setProfile(data.profile || null);
      const storage = localStorage.getItem('ss_token') ? localStorage : sessionStorage;
      storage.setItem('ss_user', JSON.stringify(data.user));
      return data.user;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    persistSession(data.token, data.user, true);
    await refreshUser();
    return data;
  };

  const login = async (payload, remember = true) => {
    const { data } = await authAPI.login(payload);
    persistSession(data.token, data.user, remember);
    await refreshUser();
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isStudent: user?.role === 'student',
        register,
        login,
        logout,
        refreshUser,
        setUser,
        setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
