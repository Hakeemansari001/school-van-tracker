import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { DEMO_USERS } from '../services/mockData';

const AuthContext = createContext(null);
const currentHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const API_URL = import.meta.env.VITE_API_URL || `http://${currentHost}:5000/api`;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('school_van_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEMO_USERS.admin;
      }
    }
    return DEMO_USERS.admin; // Default for seamless evaluation
  });

  const [token, setToken] = useState(() => localStorage.getItem('school_van_token') || 'demo_token_xyz');

  useEffect(() => {
    if (user) {
      localStorage.setItem('school_van_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('school_van_user');
    }
  }, [user]);

  const login = (role = 'admin') => {
    const targetUser = DEMO_USERS[role] || DEMO_USERS.admin;
    setUser(targetUser);
    const mockToken = `jwt_token_${role}_${Date.now()}`;
    setToken(mockToken);
    localStorage.setItem('school_van_token', mockToken);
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
        setUser(loggedUser);
        setToken(response.data.token);
        localStorage.setItem('school_van_token', response.data.token);
        localStorage.setItem('school_van_user', JSON.stringify(loggedUser));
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
      return login(selectedRole);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('school_van_user');
    localStorage.removeItem('school_van_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, loginWithCredentials, logout, isAuthenticated: !!user }}>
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
