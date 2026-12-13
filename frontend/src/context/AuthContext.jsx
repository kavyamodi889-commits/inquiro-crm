import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing session on application load
  const checkAuth = async () => {
    try {
      const response = await axiosClient.get('/auth/me');
      if (response.success && response.data?.admin) {
        setAdmin(response.data.admin);
      } else {
        setAdmin(null);
      }
    } catch (err) {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Authenticate administrator
   */
  const login = async (email, password) => {
    const response = await axiosClient.post('/auth/login', { email, password });
    if (response.success && response.data?.admin) {
      setAdmin(response.data.admin);
      return response.data.admin;
    }
    throw new Error(response.message || 'Authentication failed');
  };

  /**
   * Terminate administrator session
   */
  const logout = async () => {
    try {
      await axiosClient.post('/auth/logout');
    } catch (err) {
      console.warn('Logout network error:', err);
    } finally {
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ admin, setAdmin, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
