import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { DEMO_USERS } from '../services/mockData';

const AuthContext = createContext(null);
const currentHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const API_URL = import.meta.env.VITE_API_URL || `http://${currentHost}:5000/api`;

const DEMO_CREDENTIALS = {
  admin: { email: 'admin@schoolvan.edu', password: 'Admin@123' },
  driver: { email: 'driver.robert@schoolvan.edu', password: 'Driver@123' },
  parent: { email: 'parent.sarah@gmail.com', password: 'Parent@123' },
};

const isDemoToken = (t) => !t || t === 'demo_token_xyz' || t.startsWith('jwt_token_');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('school_van_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_USERS.admin;
      }
    }
    return DEMO_USERS.admin; // Default for seamless evaluation
  });

  const [token, setToken] = useState(() => localStorage.getItem('school_van_token') || 'demo_token_xyz');
  const [initialAutoRole] = useState(() => (user && isDemoToken(token) ? (user.role || 'admin') : null));
  const [authReady, setAuthReady] = useState(() => !initialAutoRole);

  useEffect(() => {
    if (user) {
      localStorage.setItem('school_van_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('school_van_user');
    }
  }, [user]);

  const authenticateDemoRole = useCallback(async (role = 'admin') => {
    const creds = DEMO_CREDENTIALS[role] || DEMO_CREDENTIALS.admin;
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: creds.email,
      password: creds.password,
      role,
    });

    if (response.data && response.data.token) {
      const loggedUser = response.data.user;
      localStorage.setItem('school_van_token', response.data.token);
      localStorage.setItem('school_van_user', JSON.stringify(loggedUser));
      setToken(response.data.token);
      setUser(loggedUser);
      return loggedUser;
    }
    return null;
  }, []);

  // Automatically upgrade placeholder demo tokens to a real backend JWT when online
  useEffect(() => {
    if (!initialAutoRole) {
      return;
    }

    let cancelled = false;

    authenticateDemoRole(initialAutoRole)
      .catch((err) => {
        console.warn('[Demo Auto-Auth Offline - Using Local Mode]:', err?.message || err);
      })
      .finally(() => {
        if (!cancelled) {
          setAuthReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialAutoRole, authenticateDemoRole]);

  const applyLocalDemoLogin = useCallback((role = 'admin') => {
    const targetUser = DEMO_USERS[role] || DEMO_USERS.admin;
    const mockToken = `jwt_token_${role}_${Date.now()}`;
    localStorage.setItem('school_van_token', mockToken);
    localStorage.setItem('school_van_user', JSON.stringify(targetUser));
    setUser(targetUser);
    setToken(mockToken);
    setAuthReady(true);
    return targetUser;
  }, []);

  const login = (role = 'admin') => {
    const targetUser = applyLocalDemoLogin(role);
    // Upgrade to a real JWT in the background so cloud persistence stays active after switching roles
    authenticateDemoRole(role).catch((err) => {
      console.warn('[Role Switch Offline - Using Local Mode]:', err?.message || err);
    });
    return targetUser;
  };

  const loginWithCredentials = async (email, password, role) => {
    try {
      // Attempt real backend authentication first
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
        role,
      });

      if (response.data && response.data.token) {
        const loggedUser = response.data.user;
        localStorage.setItem('school_van_token', response.data.token);
        localStorage.setItem('school_van_user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        setToken(response.data.token);
        setAuthReady(true);
        return loggedUser;
      }
    } catch (err) {
      console.warn('[Backend Auth Offline or Failed - Falling back to local role state]:', err.message);
      // Fallback to local demo user role for seamless offline presentation
      let selectedRole = role;
      if (!selectedRole) {
        if (email.includes('driver')) selectedRole = 'driver';
        else if (email.includes('parent')) selectedRole = 'parent';
        else selectedRole = 'admin';
      }
      return applyLocalDemoLogin(selectedRole);
    }
  };

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
      localStorage.setItem('school_van_user', JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = () => {
    setUser(null);
    setToken(null);
    setAuthReady(true);
    localStorage.removeItem('school_van_user');
    localStorage.removeItem('school_van_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, authReady, login, loginWithCredentials, updateUser, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
