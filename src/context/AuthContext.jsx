import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  useEffect(() => {
    window.addEventListener('session-expired', logout);
    return () => window.removeEventListener('session-expired', logout);
  }, []);

  const signIn = async (path, form) => {
    const data = await api.post(path, form);
    tokenStore.set(data.token);
    setUser(data.user);
    return data.user;
  };

  const value = {
    user,
    setUser,
    loading,
    logout,
    login: (form) => signIn('/auth/login', form),
    register: (form) => signIn('/auth/register', form),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
