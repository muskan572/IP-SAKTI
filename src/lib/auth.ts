export type SessionUser = { id: number; name: string; email: string; role: "user" | "admin" };
const TOKEN_KEY = "ipsakti_auth_token";
const USER_KEY = "ipsakti_auth_user";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getUser = (): SessionUser | null => { try { const raw = localStorage.getItem(USER_KEY); return raw ? JSON.parse(raw) as SessionUser : null; } catch { return null; } };
export const saveSession = (token: string, user: SessionUser) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); };
export const clearSession = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); };
export async function authFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers); const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) { clearSession(); if (!location.pathname.startsWith("/login")) location.href = "/login"; }
  return response;
}
