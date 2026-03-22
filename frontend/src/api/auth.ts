import { api, setAuthToken } from "./client";

const REFRESH_KEY = "minicrm_refresh_token";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function setStoredRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_KEY, token);
}

export function clearStoredRefreshToken(): void {
  localStorage.removeItem(REFRESH_KEY);
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>("/auth/login", { email, password });
  setAuthToken(res.data.accessToken);
  setStoredRefreshToken(res.data.refreshToken);
  return res.data;
}

export async function register(name: string, email: string, password: string): Promise<User> {
  const res = await api.post<User>("/auth/register", { name, email, password });
  return res.data;
}

export async function refreshAccessToken(): Promise<string> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");
  const res = await api.post<RefreshResponse>("/auth/refresh", { refreshToken });
  setAuthToken(res.data.accessToken);
  return res.data.accessToken;
}

export async function logout(): Promise<void> {
  const refreshToken = getStoredRefreshToken();
  if (refreshToken) {
    try {
      await api.post("/auth/logout", { refreshToken });
    } catch {
      // ignore
    }
    clearStoredRefreshToken();
  }
  setAuthToken(null);
}
