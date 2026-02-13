import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { verifyToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const stored = localStorage.getItem('admin');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!!token);

  const verify = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await verifyToken();
      setAdmin(data.admin);
      localStorage.setItem('admin', JSON.stringify(data.admin));
    } catch {
      setToken(null);
      setAdmin(null);
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    verify();
  }, [verify]);

  const login = (newToken, adminData) => {
    setToken(newToken);
    setAdmin(adminData);
    localStorage.setItem('token', newToken);
    localStorage.setItem('admin', JSON.stringify(adminData));
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
  };

  const value = {
    admin,
    token,
    isAuthenticated: !!token && !!admin,
    loading,
    login,
    logout,
    refreshAuth: verify,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
