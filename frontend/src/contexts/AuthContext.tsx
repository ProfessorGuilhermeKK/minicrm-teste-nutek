import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { User } from "../api/auth";
import * as authApi from "../api/auth";
import { api, isAuthError, setAuthToken } from "../api/client";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  ready: boolean;
}

const AuthContext = createContext<AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    loading: false,
    ready: false,
  });
  const refreshPromise = useRef<Promise<boolean> | null>(null);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (refreshPromise.current) return refreshPromise.current;
    const refresh = async (): Promise<boolean> => {
      try {
        const token = await authApi.refreshAccessToken();
        setState((s) => ({ ...s, token, ready: true }));
        return true;
      } catch {
        authApi.clearStoredRefreshToken();
        setAuthToken(null);
        setState({ user: null, token: null, loading: false, ready: true });
        return false;
      } finally {
        refreshPromise.current = null;
      }
    };
    refreshPromise.current = refresh();
    return refreshPromise.current;
  }, []);

  useEffect(() => {
    const rt = authApi.getStoredRefreshToken();
    if (!rt) {
      setState((s) => ({ ...s, ready: true }));
      return;
    }
    refreshToken().then(() => {});
  }, [refreshToken]);

  api.interceptors.response.use(
    (r) => r,
    async (err) => {
      const original = err.config;
      if (!isAuthError(err) || original._retry) {
        return Promise.reject(err);
      }
      original._retry = true;
      const ok = await refreshToken();
      if (ok) {
        original.headers["Authorization"] = `Bearer ${api.defaults.headers.common["Authorization"]}`;
        return api(original);
      }
      return Promise.reject(err);
    }
  );

  const login = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await authApi.login(email, password);
      setState({ user: data.user, token: data.accessToken, loading: false, ready: true });
    } finally {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      await authApi.register(name, email, password);
      await login(email, password);
    } finally {
      setState((s) => ({ ...s, loading: false }));
    }
  }, [login]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setState({ user: null, token: null, loading: false, ready: true });
  }, []);

  const value = { ...state, login, register, logout, refreshToken };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
