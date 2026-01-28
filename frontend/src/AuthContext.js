import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from './api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFullyAuthenticated, setIsFullyAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.user);
      setIsFullyAuthenticated(response.data.isFullyAuthenticated);
    } catch (error) {
      setUser(null);
      setIsFullyAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await authAPI.login(email, password);
    
    if (response.data.requiresTwoFactor) {
      return { requiresTwoFactor: true };
    }
    
    setUser(response.data.user);
    setIsFullyAuthenticated(true);
    return { requiresTwoFactor: false };
  };

  const verify2FA = async (token) => {
    const response = await authAPI.verify2FA(token);
    setUser(response.data.user);
    setIsFullyAuthenticated(true);
    return response.data;
  };

  const register = async (email, password) => {
    await authAPI.register(email, password);
  };

  const logout = async () => {
    await authAPI.logout();
    setUser(null);
    setIsFullyAuthenticated(false);
  };

  const value = {
    user,
    loading,
    isFullyAuthenticated,
    login,
    verify2FA,
    register,
    logout,
    checkAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
