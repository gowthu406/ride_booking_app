import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('rb_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('rb_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('rb_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('rb_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('rb_token', token);
    } else {
      localStorage.removeItem('rb_token');
    }
  }, [token]);

  const login = (authData) => {
    if (!authData) {
      setUser(null);
      setToken(null);
      return;
    }

    setUser(authData.user || authData);
    setToken(authData.token || null);
  };

  const logout = () => {
    localStorage.removeItem('rb_user');
    localStorage.removeItem('rb_token');
    setUser(null);
    setToken(null);
  };

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(user && token), login, logout, setUser, setToken }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
