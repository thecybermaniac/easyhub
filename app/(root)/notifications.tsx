import { useAuth } from "@/context/AuthContext";
import {
  AppNotification,
  useNotificationsStore,
} from "@/store/notifications-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function getTypeStyle(type: AppNotification["type"]): {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
} {
  switch (type) {
    case "transaction":
      return { icon: "wallet-outline", color: "#4ade80" };
    case "task":
      return { icon: "checkmark-circle-outline", color: "#34d399" };
    case "promo":
      return { icon: "gift-outline", color: "#f59e0b" };
    case "security":
      return { icon: "shield-outline", color: "#f87171" };
    case "system":
      return { icon: "settings-outline", color: "#94a3b8" };
    default:
      return { icon: "notifications-outline", color: "#6ee7b7" };
  }
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time = date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  return `${date.toLocaleDateString("en-NG", { month: "short", day: "2-digit" })}, ${time}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Single notification row
// ─────────────────────────────────────────────────────────────────────────────

const NotificationRow = ({
  item,
  onPress,
}: {
  item: AppNotification;
  onPress: (item: AppNotification) => void;
}) => {
  const { icon, color } = getTypeStyle(item.type);

  return (
    <TouchableOpacity
      onPress={() => onPress(item)}
      activeOpacity={0.75}
      className="flex-row items-center px-5 py-4 border-y-[0.5px] border-border/10"
      style={{
        backgroundColor: item.is_read ? "transparent" : "#131619",
      }}
    >
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3 mt-0.5"
        style={{ backgroundColor: `${color}18` }}
      >
        <Ionicons name={icon} size={18} color={color} />
      </View>

      <View className="flex-1">
        <View className="flex-row items-start justify-between">
          <Text
            className="text-foreground-dark font-PoppinsMedium text-sm flex-1 mr-2"
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text className="text-foreground-muted-dark font-PoppinsRegular text-[10px] mt-0.5">
            {formatDate(item.created_at)}
          </Text>
        </View>

        <Text
          className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5 leading-4"
          numberOfLines={2}
        >
          {item.body}
        </Text>
      </View>

      {!item.is_read && (
        <View className="w-2 h-2 rounded-full bg-brand ml-2 mt-4" />
      )}
    </TouchableOpacity>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main screen
// ─────────────────────────────────────────────────────────────────────────────

const NotificationsScreen = () => {
  const { token } = useAuth();

  // Pull everything straight from the store. No local fetch on mount —
  // index.tsx already preloaded this. We only fetch here for pull-to-refresh
  // and pagination ("load more").
  const {
    notifications,
    unreadCount,
    meta,
    hasLoaded,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationsStore();

  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Safety net: if the user somehow lands here before the preload finished
  // (e.g. very fast navigation, or a fresh deep link into this screen),
  // fetch once. hasLoaded prevents this from re-firing on every mount.
  useEffect(() => {
    if (!hasLoaded && token) {
      fetchNotifications(token);
    }
  }, [hasLoaded, token, fetchNotifications]);

  const onRefresh = async () => {
    if (!token) return;
    setRefreshing(true);
    await fetchNotifications(token, 1);
    setRefreshing(false);
  };

  const onLoadMore = async () => {
    if (!token || loadingMore || meta.current_page >= meta.last_page) return;
    setLoadingMore(true);
    await fetchNotifications(token, meta.current_page + 1, true);
    setLoadingMore(false);
  };

  const handlePress = (item: AppNotification) => {
    if (!item.is_read && token) {
      markAsRead(token, item.id);
    }

    if (item.type === "transaction") {
      // router.push("/transactions");
    } else if (item.type === "task") {
      router.push("/");
    } else if (item.type === "promo") {
      router.push("/rewards");
    }
  };

  const handleMarkAllRead = () => {
    if (!token) return;
    markAllAsRead(token);
  };

  // Loading spinner only shows on the very first ever load (no cached data yet).
  if (!hasLoaded && notifications.length === 0) {
    return (
      <SafeAreaView className="bg-background-dark flex-1 items-center justify-center">
        <ActivityIndicator color="#065f46" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="bg-background-dark flex-1">
      {/* Header */}
      <View className="flex-row items-start justify-between p-4">
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          className="mr-3"
        >
          <ArrowLeft color="white" size={20} />
        </TouchableOpacity>

        <View className="flex-1">
          <Text className="text-foreground-dark font-PoppinsMedium text-base">
            Notifications
          </Text>
          <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs">
            {unreadCount} unread
          </Text>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead} activeOpacity={0.8}>
            <Text className="text-brand font-PoppinsMedium text-xs">
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <NotificationRow item={item} onPress={handlePress} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#065f46"]}
          />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loadingMore ? (
            <View className="py-4 items-center">
              <ActivityIndicator size="small" color="#065f46" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center mt-24 px-10">
            <Ionicons
              name="notifications-off-outline"
              size={48}
              color="#374151"
            />
            <Text className="text-foreground-muted-dark font-PoppinsMedium text-sm mt-4 text-center">
              No notifications yet
            </Text>
            <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-1 text-center">
              We'll let you know when something comes up.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default NotificationsScreen;
