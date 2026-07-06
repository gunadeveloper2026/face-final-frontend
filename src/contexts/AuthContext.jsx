import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginRequest, register as registerRequest, setAuthToken } from '../services/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('face_attendance_token');
    const storedUser = localStorage.getItem('face_attendance_user');
    if (token) {
      setAuthToken(token);
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error('Unable to parse stored user', err);
        }
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const res = await loginRequest(credentials);
    const { token, user: userData } = res.data;
    setAuthToken(token);
    localStorage.setItem('face_attendance_token', token);
    localStorage.setItem('face_attendance_user', JSON.stringify(userData));
    setUser(userData);
    return res;
  };

  const register = async (payload) => {
    return registerRequest(payload);
  };

  const logout = () => {
    setAuthToken(null);
    localStorage.removeItem('face_attendance_token');
    localStorage.removeItem('face_attendance_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, logout, register, loading }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
