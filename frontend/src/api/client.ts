import axios, { type AxiosError } from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

export function setAuthToken(token: string | null): void {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
}

export function isAuthError(err: unknown): boolean {
  const ax = err as AxiosError<{ error?: string }>;
  return ax.response?.status === 401 || ax.response?.data?.error === "Token inválido ou expirado";
}
