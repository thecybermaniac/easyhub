import { AuthStorage } from "./auth";
import { BASE_URL } from "./utils";

let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (fn: () => void) => {
  onSessionExpired = fn;
};

export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = await AuthStorage.getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 401) {
    await AuthStorage.clearAll();
    onSessionExpired?.();
  }

  return res;
}
