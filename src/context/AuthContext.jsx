import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null); // provider application info
  const [loading, setLoading] = useState(!!localStorage.getItem('sahulat_token'));

  const loadMe = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user); setProfile(data.profile);
    } catch { setUser(null); setProfile(null); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (localStorage.getItem('sahulat_token')) loadMe(); }, [loadMe]);
  useEffect(() => {
    const out = () => { setUser(null); setProfile(null); };
    window.addEventListener('sahulat:logout', out);
    return () => window.removeEventListener('sahulat:logout', out);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('sahulat_token', data.token);
    await loadMe();
    return data.user;
  };
  // `form` may be a FormData (provider with documents) or a plain object
  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('sahulat_token', data.token);
    await loadMe();
    return data.user;
  };
  const logout = () => { localStorage.removeItem('sahulat_token'); setUser(null); setProfile(null); };

  return <AuthContext.Provider value={{ user, profile, loading, login, register, logout, reload: loadMe, setUser }}>{children}</AuthContext.Provider>;
}
