import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAccessToken } from '../services/api';

type User = { id: string; email: string; name: string; role: string };

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  login: (email: string, password: string, clientId?: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string, clientId?: string) => {
    const res = await api.post('/auth/login', { email, password, clientId });
    setToken(res.data.accessToken);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh');
      setToken(res.data.accessToken);
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
    } catch {
      setToken(null);
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setToken(null);
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    // Silent refresh on mount
    refresh();
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, accessToken: token, login, logout, refresh }),
    [user, token, login, logout, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
