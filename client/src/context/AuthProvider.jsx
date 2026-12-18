import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/auth';
import { AuthContext } from './AuthContext.jsx';

function readStoredUser() {
  try {
    const stored = localStorage.getItem('beautivoUser');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));

  useEffect(() => {
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
    } else {
      localStorage.removeItem('accessToken');
    }
  }, [accessToken]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('beautivoUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('beautivoUser');
    }
  }, [user]);

  const refreshUser = useCallback(async () => {
    const freshUser = await fetchCurrentUser();
    setUser(freshUser);
    return freshUser;
  }, []);

  // Revalidate the stored session on load so names, roles and the worker
  // profile id stay in sync after a profile is created or changed.
  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }

    let active = true;

    async function validateSession() {
      try {
        const freshUser = await fetchCurrentUser();
        if (active) setUser(freshUser);
      } catch (error) {
        if (active && (error.status === 401 || error.status === 403)) {
          setAccessToken(null);
          setUser(null);
        }
      }
    }

    validateSession();

    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    function handleSessionExpired() {
      setAccessToken(null);
      setUser(null);
    }

    window.addEventListener('beautivo:session-expired', handleSessionExpired);
    return () => window.removeEventListener('beautivo:session-expired', handleSessionExpired);
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      setUser,
      setAccessToken,
      refreshUser,
      async login(credentials) {
        const data = await loginUser(credentials);
        setAccessToken(data.accessToken);
        setUser(data.user);
        return data;
      },
      async register(payload) {
        return registerUser(payload);
      },
      async logout() {
        try {
          await logoutUser();
        } finally {
          setAccessToken(null);
          setUser(null);
        }
      },
    }),
    [user, accessToken, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
