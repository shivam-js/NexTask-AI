import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nextask_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((userData, token) => {
    localStorage.setItem('nextask_token', token);
    localStorage.setItem('nextask_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nextask_token');
    localStorage.removeItem('nextask_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('nextask_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('nextask_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        logout();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [logout]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const deleteAccount = async () => {
    await authApi.deleteAccount();
    logout();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
