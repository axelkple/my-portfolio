import { createContext, useContext, useEffect, useState } from 'react';
import { signIn, signUpAndLogin, logout, getMe } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session after a page refresh
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    getMe()
      .then(setUser)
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
    await logout();
    setUser(null);
  };

  const value = { user, loading, isAuthenticated: !!user, isAdmin: user?.role === 'admin', login, register, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);