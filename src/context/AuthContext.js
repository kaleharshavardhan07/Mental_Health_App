import React, { createContext, useContext, useState, useCallback } from 'react';
import { getMe, login as apiLogin, signup as apiSignup, logout as apiLogout, acceptConsent as apiConsent } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const res = await apiLogin(email, password);
      setUser(res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (name, email, password, age, gender) => {
    setLoading(true);
    try {
      const res = await apiSignup(name, email, password, age, gender);
      setUser(res.data.user);
      return res.data;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await apiLogout();
    } catch (err) {
      console.warn('API logout failed, but local state will be cleared.', err);
    } finally {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const acceptConsent = useCallback(async () => {
    const res = await apiConsent();
    setUser((prev) => ({ ...prev, consentAccepted: true }));
    return res.data;
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await getMe();
      setUser(res.data.user);
    } catch {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, acceptConsent, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
