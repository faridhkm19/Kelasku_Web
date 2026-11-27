import { createContext, useContext, useMemo, useState } from 'react';
import { login as loginRequest } from '../features/auth/api/authApi';
import { decodeIdDariToken } from '../lib/decodeToken';

const AuthContext = createContext(null);

const KUNCI_TOKEN = 'kelasku_token';
const KUNCI_ROLES = 'kelasku_roles';

// eslint-disable-next-line react/prop-types
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(KUNCI_TOKEN));
  const [roles, setRoles] = useState(() => {
    const tokenTersimpan = localStorage.getItem(KUNCI_TOKEN);
    const rolesTersimpan = localStorage.getItem(KUNCI_ROLES);
    if (tokenTersimpan && rolesTersimpan) {
      return JSON.parse(rolesTersimpan);
    }
    return [];
  });
  const [harusGantiPassword, setHarusGantiPassword] = useState(false);
  const loading = false;
  const userId = useMemo(() => decodeIdDariToken(token), [token]);

  async function login(npm, password) {
    const hasil = await loginRequest(npm, password);
    setToken(hasil.token);
    setRoles(hasil.roles);
    setHarusGantiPassword(Boolean(hasil.harusGantiPassword));
    localStorage.setItem(KUNCI_TOKEN, hasil.token);
    localStorage.setItem(KUNCI_ROLES, JSON.stringify(hasil.roles));
    return hasil;
  }

  function logout() {
    setToken(null);
    setRoles([]);
    setHarusGantiPassword(false);
    localStorage.removeItem(KUNCI_TOKEN);
    localStorage.removeItem(KUNCI_ROLES);
  }

  const value = {
    token,
    userId,
    roles,
    harusGantiPassword,
    isLoggedIn: Boolean(token),
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return context;
}
