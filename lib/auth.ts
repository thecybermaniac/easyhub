import { useUserStore } from "@/store/user-store";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "./utils";

export type LoginPreference = "remember_me" | "always_require" | "inactivity";

const KEYS = {
  TOKEN: "auth_token",
  PREFERENCE: "login_preference",
  LAST_ACTIVE: "last_active_at",
} as const;

const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes

export type SessionStatus = "valid" | "invalid" | "unreachable";

export async function verifySession(token: string): Promise<SessionStatus> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${BASE_URL}/user/session`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    console.log("[verifySession]", res.status, `${BASE_URL}/user/session`);

    if (res.status === 401 || res.status === 403 || res.status === 404) {
      return "invalid";
    }
    return res.ok ? "valid" : "unreachable";
  } catch {
    return "unreachable";
  }
}

export const AuthStorage = {
  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(KEYS.TOKEN);
    } catch {
      return null;
    }
  },

  async saveToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.TOKEN, token);
  },

  async getPreference(): Promise<LoginPreference | null> {
    try {
      return (await SecureStore.getItemAsync(
        KEYS.PREFERENCE,
      )) as LoginPreference | null;
    } catch {
      return null;
    }
  },

  async savePreference(preference: LoginPreference): Promise<void> {
    await SecureStore.setItemAsync(KEYS.PREFERENCE, preference);
  },

  async getLastActive(): Promise<number | null> {
    try {
      const val = await SecureStore.getItemAsync(KEYS.LAST_ACTIVE);
      return val ? parseInt(val, 10) : null;
    } catch {
      return null;
    }
  },

  async updateLastActive(): Promise<void> {
    await SecureStore.setItemAsync(KEYS.LAST_ACTIVE, Date.now().toString());
  },

  async clearAll(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEYS.TOKEN),
      SecureStore.deleteItemAsync(KEYS.PREFERENCE),
      SecureStore.deleteItemAsync(KEYS.LAST_ACTIVE),
    ]);
  },
};

export async function resolveAuthState(): Promise<{
  isAuthenticated: boolean;
  requiresPinReEntry: boolean;
}> {
  const token = await AuthStorage.getToken();

  if (!token) {
    return { isAuthenticated: false, requiresPinReEntry: false };
  }

  const status = await verifySession(token);

  if (status === "invalid") {
    await AuthStorage.clearAll();
    useUserStore.getState().clearUser();
    console.log("[resolveAuthState] Session invalid, token cleared");
    return { isAuthenticated: false, requiresPinReEntry: false };
  }

  const preference = await AuthStorage.getPreference();

  if (!preference || preference === "remember_me") {
    return { isAuthenticated: true, requiresPinReEntry: false };
  }

  if (preference === "always_require") {
    return { isAuthenticated: true, requiresPinReEntry: true };
  }

  if (preference === "inactivity") {
    const lastActive = await AuthStorage.getLastActive();
    if (!lastActive) {
      return { isAuthenticated: true, requiresPinReEntry: true };
    }
    const elapsed = Date.now() - lastActive;
    const timedOut = elapsed >= INACTIVITY_TIMEOUT_MS;
    return { isAuthenticated: true, requiresPinReEntry: timedOut };
  }

  return { isAuthenticated: false, requiresPinReEntry: false };
}
