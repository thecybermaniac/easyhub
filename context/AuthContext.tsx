import {
  AuthStorage,
  LoginPreference,
  resolveAuthState,
  verifySession,
} from "@/lib/auth";
import {
  deregisterPushToken,
  registerPushToken,
  setupNotificationHandler,
  useNotificationListeners,
} from "@/lib/notification";
import { useUserStore } from "@/store/user-store";
import { router } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";

// Call this once at module level — it runs before any component mounts,
// which is exactly when Expo needs it configured.
setupNotificationHandler();

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

interface AuthContextValue {
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (token: string, preference: LoginPreference) => Promise<void>;
  signOut: () => Promise<void>;
  updateLastActive: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const appState = useRef(AppState.currentState);
  const { setUser } = useUserStore();

  // ── Notification tap listener ──────────────────────────────────────────────
  // Now passed the current token so it can re-fetch the notifications store
  // when a push arrives in the foreground OR is tapped from outside the app.
  useNotificationListeners(token);

  // ── Fetch /auth/me and hydrate user store ──────────────────────────────────
  const fetchAndSetUser = useCallback(
    async (authToken: string) => {
      try {
        const res = await fetch(`${BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!res.ok) return;

        const data = await res.json();
        setUser(data.user);
      } catch (error) {
        console.log("Failed to fetch user:", error);
      }
    },
    [setUser],
  );

  // ── Boot: resolve auth state on cold launch ────────────────────────────────
  useEffect(() => {
    (async () => {
      const { isAuthenticated, requiresPinReEntry } = await resolveAuthState();

      if (!isAuthenticated) {
        setIsLoading(false);
        router.replace("/(auth)/welcome");
        return;
      }

      const storedToken = await AuthStorage.getToken();
      setToken(storedToken);
      setIsAuthenticated(true);

      if (storedToken) {
        await fetchAndSetUser(storedToken);

        // The user is resuming an existing session (app was force-closed or
        // the device rebooted). Re-register the push token in case it changed
        // (e.g. app was reinstalled). This is safe to call repeatedly —
        // the backend uses updateOrCreate, so it won't create duplicates.
        await registerPushToken(storedToken);
      }

      setIsLoading(false);

      if (requiresPinReEntry) {
        router.replace("/(auth)/sign-in");
      } else {
        router.replace("/(root)/(tabs)");
      }
    })();
  }, [fetchAndSetUser]);

  const logout = useCallback(async () => {
    await AuthStorage.clearAll();
    setToken(null);
    useUserStore.getState().clearUser();
    router.replace("/sign-in");
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;

      const t = await AuthStorage.getToken();
      if (!t) return;

      if ((await verifySession(t)) === "invalid") {
        await logout();
      }
    });

    return () => sub.remove();
  }, [logout]);

  // ── Inactivity: check when app comes to foreground ─────────────────────────
  useEffect(() => {
    const handleAppStateChange = async (nextState: AppStateStatus) => {
      const wasBackground =
        appState.current === "background" || appState.current === "inactive";

      if (wasBackground && nextState === "active") {
        const preference = await AuthStorage.getPreference();

        if (preference === "inactivity" && token) {
          const { requiresPinReEntry } = await resolveAuthState();
          if (requiresPinReEntry) {
            router.replace("/(auth)/sign-in");
          } else {
            await AuthStorage.updateLastActive();
          }
        }
      }

      if (nextState === "background") {
        const preference = await AuthStorage.getPreference();
        if (preference === "inactivity") {
          await AuthStorage.updateLastActive();
        }
      }

      appState.current = nextState;
    };

    const sub = AppState.addEventListener("change", handleAppStateChange);
    return () => sub.remove();
  }, [token]);

  // ── Sign in ────────────────────────────────────────────────────────────────
  const signIn = useCallback(
    async (newToken: string, preference: LoginPreference) => {
      await AuthStorage.saveToken(newToken);
      await AuthStorage.savePreference(preference);

      if (preference === "inactivity") {
        await AuthStorage.updateLastActive();
      }

      setToken(newToken);
      setIsAuthenticated(true);

      await fetchAndSetUser(newToken);

      // Register push token right after sign-in. At this point the user has
      // just authenticated, so it's the right moment to ask for permission
      // (if not already granted) and send the token to the backend.
      await registerPushToken(newToken);
    },
    [fetchAndSetUser],
  );

  // ── Sign out ───────────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    // Deregister BEFORE clearing the token, because deregisterPushToken
    // needs the current token to make the authenticated DELETE /push-token call.
    if (token) {
      await deregisterPushToken(token);
    }

    await AuthStorage.clearAll();
    setToken(null);
    setIsAuthenticated(false);
    setUser(null);
    router.replace("/(auth)/sign-in");
  }, [token, setUser]);

  const updateLastActive = useCallback(async () => {
    await AuthStorage.updateLastActive();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated,
        isLoading,
        signIn,
        signOut,
        updateLastActive,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
