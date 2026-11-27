import { createContext, useContext, useEffect, useState } from 'react';
import { signIn, signUpAndLogin, logout, getMe } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

 
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    getMe()
      .then((data) => setUser(data.user ?? data)) 
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await signIn(credentials);
    setUser(data.user);
    return data;
  };

  const register = async (details) => {
    const data = await signUpAndLogin(details);
    setUser(data.user);
    return data;
  };

  const signOut = async () => {
    try {
      await logout();
    } catch (e) {
      console.error('Logout failed:', e);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  const value = { user, loading, isAuthenticated: !!user, isAdmin: user?.role === 'admin', login, register, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);