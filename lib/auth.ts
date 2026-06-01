import { TokenCache } from "@clerk/expo";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { appwriteConfig, db } from "./appwrite/config";

// ─── Constants ────────────────────────────────────────────────────────────────

export const LOGIN_PREF_KEY = "login_preference";
export const LOGIN_LAST_ACTIVE_KEY = "login_last_active_at";
export const LOGIN_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes in ms
export const PENDING_SIGNOUT_KEY = "pending_sign_out";

export type LoginPreference = "remember" | "always" | "timeout";

// ─── In-memory cold-launch gate ───────────────────────────────────────────────
// getToken is called repeatedly during a live session (token refreshes, API
// calls, etc). We only want to enforce the login preference on the very first
// getToken call after a cold launch — not on every subsequent call.
// This flag lives in JS memory so it resets to false on every cold launch
// (process restart) but stays true for the lifetime of the running session.
let sessionInitialCheckDone = false;

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const stampLastActive = async (): Promise<void> => {
  await SecureStore.setItemAsync(LOGIN_LAST_ACTIVE_KEY, Date.now().toString());
};

export const getLoginPreference = async (): Promise<LoginPreference> => {
  const pref = await SecureStore.getItemAsync(LOGIN_PREF_KEY);
  return (pref as LoginPreference) ?? "remember";
};

export const saveLoginPreference = async (
  pref: LoginPreference,
): Promise<void> => {
  await SecureStore.setItemAsync(LOGIN_PREF_KEY, pref);
};

/**
 * Call after a successful sign-in or sign-up to mark the session as
 * active so subsequent getToken calls are not re-evaluated.
 */
export const markSessionActive = (): void => {
  sessionInitialCheckDone = true;
};

/**
 * Reads and clears the pending sign-out flag.
 * Returns true if InitialAuthCheck should call signOut().
 */
export const consumePendingSignOut = async (): Promise<boolean> => {
  const flag = await SecureStore.getItemAsync(PENDING_SIGNOUT_KEY);
  if (flag === "true") {
    await SecureStore.deleteItemAsync(PENDING_SIGNOUT_KEY);
    return true;
  }
  return false;
};

const shouldHonourToken = async (): Promise<boolean> => {
  const pref = await getLoginPreference();

  if (pref === "remember") return true;
  if (pref === "always") return false;

  // "timeout" — check elapsed time since last active stamp
  const raw = await SecureStore.getItemAsync(LOGIN_LAST_ACTIVE_KEY);
  if (!raw) return false;

  const elapsed = Date.now() - parseInt(raw, 10);
  return elapsed < LOGIN_TIMEOUT_MS;
};

// ─── Token Cache ──────────────────────────────────────────────────────────────

const createTokenCache = (): TokenCache => {
  return {
    getToken: async (key: string) => {
      try {
        const item = await SecureStore.getItemAsync(key);

        if (!item) {
          console.log("No values stored under key: " + key);
          return null;
        }

        if (key.includes("clerk") || key.includes("__client")) {
          if (!sessionInitialCheckDone) {
            // This is the first getToken call of this process lifetime —
            // i.e. a cold launch. Enforce the preference now.
            const honour = await shouldHonourToken();

            if (!honour) {
              // Flag for InitialAuthCheck to call signOut() cleanly.
              await SecureStore.setItemAsync(PENDING_SIGNOUT_KEY, "true");
              console.log(
                "Login preference requires re-auth — sign-out pending 🔒",
              );
              // Return the token once so Clerk can finish initialising,
              // then InitialAuthCheck will sign out on the JS side.
              return item;
            }

            // Cold launch passed — stamp active and gate all future calls.
            await stampLastActive();
            sessionInitialCheckDone = true;
          }
          // All subsequent getToken calls during the session skip the check.
        }

        console.log(`${key} was used 🔐`);
        return item;
      } catch (error) {
        console.error("secure store get item error: ", error);
        await SecureStore.deleteItemAsync(key);
        return null;
      }
    },

    saveToken: (key: string, token: string) => {
      return SecureStore.setItemAsync(key, token);
    },
  };
};

export const tokenCache =
  Platform.OS !== "web" ? createTokenCache() : undefined;

// ─── Google OAuth ─────────────────────────────────────────────────────────────

export const googleOAuth = async (
  startSSOFlow: any,
  isDarkMode: boolean,
  setUser: any,
) => {
  try {
    const { createdSessionId, signUp, setActive } = await startSSOFlow({
      strategy: "oauth_google",
      redirectUrl: Linking.createURL("/(root)/(tabs)", {
        scheme: "vtuapp",
      }),
    });

    if (createdSessionId) {
      if (setActive) {
        await setActive!({ session: createdSessionId });

        // Mark session as active so getToken skips re-auth checks going forward
        markSessionActive();
        await stampLastActive();

        if (signUp.createdUserId) {
          const userSettings = {
            showBalance: true,
            darkMode: isDarkMode,
          };
          await db.createRow({
            databaseId: appwriteConfig.dbId,
            tableId: "users",
            rowId: signUp.createdUserId || "",
            data: {
              name: signUp.firstName + " " + signUp.lastName,
              email: signUp.emailAddress,
              settings: JSON.stringify(userSettings),
            },
          });

          const normalizedUserData = {
            $id: signUp?.createdUserId || "",
            name: signUp?.firstName + " " + signUp?.lastName || "",
            email: signUp?.emailAddress || "",
            balance: "0.00",
            settings: userSettings,
          };

          setUser(normalizedUserData);
        }

        return {
          success: true,
          code: "success",
          message: "You have been successfully authenticated",
        };
      }
    }

    return {
      success: false,
      code: "failed",
      message: "An error occurred",
    };
  } catch (error: any) {
    console.log(error);
    return {
      success: false,
      code: error.code,
      message: error?.errors[0]?.longMessage,
    };
  }
};
