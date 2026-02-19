import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'streamvault_token';
const REMEMBER_KEY = 'streamvault_remember';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(() => {
    try {
      const remember = localStorage.getItem(REMEMBER_KEY) === 'true';
      if (remember) return localStorage.getItem(TOKEN_KEY);
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistToken = useCallback((newToken, remember = false) => {
    setTokenState(newToken);
    try {
      if (newToken) {
        if (remember) {
          localStorage.setItem(REMEMBER_KEY, 'true');
          localStorage.setItem(TOKEN_KEY, newToken);
          sessionStorage.removeItem(TOKEN_KEY);
        } else {
          sessionStorage.setItem(TOKEN_KEY, newToken);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(REMEMBER_KEY);
        }
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REMEMBER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // If storage fails, we still keep token in state
    }
  }, []);

  // Bootstrap user from existing token
  useEffect(() => {
    const load = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const data = await authApi.getMe(token);
        setUser(data.user);
      } catch {
        persistToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, persistToken]);

  const login = useCallback(
    async ({ usernameOrEmail, password, rememberMe = false }) => {
      const data = await authApi.login({
        usernameOrEmail,
        password,
        rememberMe,
      });
      persistToken(data.token, rememberMe);
      setUser(data.user);
      return data;
    },
    [persistToken]
  );

  const register = useCallback(
    async ({ username, email, password, phone }) => {
      const data = await authApi.register({
        username,
        email,
        password,
        phone,
      });
      // After registration, keep user logged in for a smoother UX
      persistToken(data.token, false);
      setUser(data.user);
      return data;
    },
    [persistToken]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore logout network errors
    }
    persistToken(null);
    setUser(null);
  }, [persistToken]);

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
