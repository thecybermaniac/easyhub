import { useNotificationsStore } from "@/store/notifications-store";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// ─────────────────────────────────────────────────────────────────────────────
// Global handler — controls how notifications behave when the app is OPEN.
// ─────────────────────────────────────────────────────────────────────────────
export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// ── registerPushToken / deregisterPushToken stay exactly as before ───────────
export async function registerPushToken(authToken: string): Promise<void> {
  if (!Device.isDevice) {
    console.log("[Push] Skipping token registration — not a physical device.");
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("[Push] Permission denied by user.");
    return;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#065f46",
    });
  }

  const { data: expoPushToken } = await Notifications.getExpoPushTokenAsync({
    projectId: Constants.expoConfig?.extra?.eas?.projectId,
  });

  console.log("[Push] Expo token:", expoPushToken);

  try {
    await fetch(`${BASE_URL}/push-token`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token: expoPushToken,
        platform: Platform.OS,
      }),
    });
  } catch (err) {
    console.log("[Push] Failed to save token to backend:", err);
  }
}

export async function deregisterPushToken(authToken: string): Promise<void> {
  if (!Device.isDevice) return;

  try {
    const { data: expoPushToken } = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    });

    await fetch(`${BASE_URL}/push-token`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token: expoPushToken }),
    });
  } catch (err) {
    console.log("[Push] Failed to remove token from backend:", err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook: useNotificationListeners
//
// Now accepts the auth token so both listeners can sync the Zustand store —
// not just navigate or log. This is the actual fix for the bug:
//
//   - Foreground: a push arrives while the app is open and visible.
//     We bump unreadCount immediately (no network round-trip needed for the
//     badge), then do a full re-fetch in the background to keep the
//     notifications LIST in sync too (so opening /notifications shows it).
//
//   - Tap from background/killed: the user was OUTSIDE the app, tapped the
//     system notification, and got routed back in. The store could be
//     completely stale at this point (built at last cold boot / preload).
//     We force a fresh fetchNotifications() BEFORE navigating, so whatever
//     screen they land on already has up-to-date data.
// ─────────────────────────────────────────────────────────────────────────────
export function useNotificationListeners(token: string | null) {
  const foregroundSub = useRef<Notifications.EventSubscription | null>(null);
  const tapSub = useRef<Notifications.EventSubscription | null>(null);

  // Keep a ref to the latest token so listener callbacks (registered once on
  // mount) always read the current value instead of closing over a stale one.
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    const { incrementUnread, fetchNotifications } =
      useNotificationsStore.getState();

    // ── Scenario A: app is open, notification arrives ─────────────────────
    foregroundSub.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("[Push] Received in foreground:", notification);

        // Instant badge bump — no need to wait on the network for this.
        incrementUnread();

        // Then reconcile the full list/meta with the backend in the
        // background so the Notifications screen is correct if opened next.
        if (tokenRef.current) {
          fetchNotifications(tokenRef.current);
        }
      },
    );

    // ── Scenario B: user tapped a notification from system tray ───────────
    tapSub.current = Notifications.addNotificationResponseReceivedListener(
      async (response) => {
        const data = response.notification.request.content.data as Record<
          string,
          any
        >;
        console.log("[Push] User tapped notification, data:", data);

        // Force-refresh the store BEFORE navigating. This is the critical
        // fix: without this, the store still holds whatever was preloaded
        // at last app boot, even though a brand-new notification (and
        // possibly a balance change) just happened on the backend.
        if (tokenRef.current) {
          await fetchNotifications(tokenRef.current);
        }

        if (data?.type === "transaction") {
          // router.push("/transactions");
        } else if (data?.type === "task") {
          router.push("/");
        } else if (data?.type === "promo") {
          router.push("/rewards");
        } else {
          router.push("/notifications");
        }
      },
    );

    return () => {
      foregroundSub.current?.remove();
      tapSub.current?.remove();
    };
  }, []);
}
