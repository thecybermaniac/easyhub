import LineChart from "@/components/charts/LineChart";
import PieChart from "@/components/charts/PieChart";
import TodoSlider from "@/components/TodoSlider";
import { images } from "@/constants";
import { services } from "@/constants/data";
import { useAuth } from "@/context/AuthContext";
import { getUserName } from "@/lib/utils";
import { useNotificationsStore } from "@/store/notifications-store";
import { useQuickActionsStore } from "@/store/quickAction-store";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Bell, Eye, EyeOff, History, Plus } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SPENDING_LINE_DATA = [
  { label: "Jan", value: 12400 },
  { label: "Feb", value: 8900 },
  { label: "Mar", value: 15200 },
  { label: "Apr", value: 11700 },
  { label: "May", value: 19800 },
  { label: "Jun", value: 14300 },
  { label: "Jul", value: 17500 },
];

const PIE_DATA = [
  { label: "Airtime", value: 35, color: "#065f46" },
  { label: "Data", value: 28, color: "#10b981" },
  { label: "Electricity", value: 20, color: "#34d399" },
  { label: "Cable TV", value: 17, color: "#6ee7b7" },
  { label: "Others", value: 10, color: "#9ca3af" },
];

interface Todo {
  id: string;
  icon: string;
  title: string;
  description: string;
  buttonLabel: string;
  onPress: () => void;
}

const HomeScreen = () => {
  const { user, setUser } = useUserStore();
  const { token } = useAuth();
  const [showBalance, setShowBalance] = useState(
    user?.settings?.showBalance ?? true,
  );

  // ── Read straight from Zustand — no fetch, no useEffect, no loading flash ──
  // Both stores were already populated by the root index.tsx preload step
  // right after sign-in / cold boot resolved.
  const { unreadCount } = useNotificationsStore();
  const { tasks, removeTask, fetchTasks } = useQuickActionsStore();

  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  useEffect(() => {
    // Fetch tasks on mount to ensure we have the latest data
    if (token && tasks.length === 0) {
      fetchTasks(token);
    }
  }, [token]);

  // Map raw tasks -> TodoSlider shape here, at render time, instead of
  // storing mapped objects (with closures) in Zustand. Closures don't
  // serialize well and would go stale if the store ever persists/rehydrates.
  const todos: Todo[] = tasks.map((task) => ({
    id: String(task.id),
    icon: task.icon,
    title: task.title,
    description: task.description,
    buttonLabel: task.reward > 0 ? "claim" : "go",
    onPress: () => handleCompleteTask(task.id, task.link, task.reward),
  }));

  // ── Complete a task ───────────────────────────────────────────────────────
  const handleCompleteTask = async (
    taskId: number,
    link: string | null,
    reward: number,
  ) => {
    if (link) {
      router.push(link as any);
    }

    try {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/tasks/${taskId}/complete`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) return;

      // Remove completed task from the store — every screen using
      // useQuickActionsStore re-renders automatically.
      removeTask(taskId);

      if (reward > 0) {
        setUser((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            balance: (Number(prev.balance) + reward).toFixed(2),
          };
        });
      }
    } catch (error) {
      console.log("Failed to complete task:", error);
    }
  };

  const balanceToggle = async () => {
    const newValue = !showBalance;

    try {
      // Optimistic update — flip the UI instantly, don't wait on the network.
      setShowBalance(newValue);

      const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/user/settings`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            settings: { showBalance: newValue },
          }),
        },
      );

      if (!res.ok) {
        // Revert on failure so the UI doesn't lie about what's saved.
        setShowBalance(!newValue);
        return;
      }

      const data = await res.json();

      // Backend returns the full merged settings object — sync it back
      // into the user store so other screens reading user.settings stay
      // in sync too (e.g. ServicePreference screen).
      setUser((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          settings: data.settings,
        };
      });
    } catch (error) {
      console.log("Failed to update settings:", error);
      setShowBalance(!newValue);
    }
  };

  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <View className="flex flex-row justify-between items-center p-4">
        <View className="flex-row items-center gap-1.5">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/profile")}
          >
            <Image
              source={
                user?.avatar ? { uri: user.avatar } : images.defaultProfile
              }
              className="w-10 h-10 rounded-full border-2 border-border"
              resizeMode="cover"
            />
          </TouchableOpacity>
          <View>
            <Text className="text-foreground-dark text-base font-PoppinsMedium">
              Welcome, {getUserName(user?.name)}
            </Text>
            <Text className="text-foreground-muted-dark font-PoppinsMedium text-xs">
              Level {user?.level}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          className="relative"
          onPress={() => router.push("/notifications")}
        >
          <Bell color={isDarkMode ? "white" : "black"} size={20} />
          {unreadCount > 0 && (
            <View className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 items-center justify-center">
              <Text className="text-white text-[8px] font-PoppinsBold">
                {unreadCount > 9 ? "9+" : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="h-full px-4">
        {/* Balance Card */}
        <View className="w-full bg-brand px-4 py-6 rounded flex flex-col gap-8 overflow-hidden">
          <View className="absolute inset-0 overflow-hidden">
            <View className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
            <View className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/5" />
            <View className="absolute top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
            <View className="absolute top-2 left-1/2 w-20 h-20 rounded-full bg-white/[0.03]" />
          </View>

          <View className="flex flex-row justify-between items-start">
            <View>
              <Text className="text-sm text-[#f8f8f880] font-PoppinsRegular mb-1">
                Available Balance
              </Text>
              {showBalance ? (
                <Text className="text-3xl text-foreground-dark font-RobotoBold">
                  ₦
                  {Number(user?.balance || 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              ) : (
                <Text className="text-3xl text-foreground-dark font-RobotoBold tracking-widest">
                  •••••••
                </Text>
              )}
            </View>
            <TouchableOpacity onPress={balanceToggle} activeOpacity={0.8}>
              {showBalance ? (
                <Eye size={20} color="#f8f8f880" />
              ) : (
                <EyeOff size={20} color="#f8f8f880" />
              )}
            </TouchableOpacity>
          </View>

          <View className="flex flex-row gap-1">
            <TouchableOpacity
              className="flex flex-row items-center gap-1 bg-emerald-500/40 px-3 py-2 rounded-full"
              activeOpacity={0.8}
              onPress={() => router.push("/(root)/fund")}
            >
              <Plus size={12} color="white" />
              <Text className="text-xs text-foreground-dark font-PoppinsMedium">
                Fund
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex flex-row items-center gap-1 bg-emerald-500/40 px-3 py-2 rounded-full"
              activeOpacity={0.8}
            >
              <History size={12} color="white" />
              <Text className="text-xs text-foreground-dark font-PoppinsMedium">
                History
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Only render TodoSlider when there are pending tasks */}
        {todos.length > 0 && (
          <View className="mt-4">
            <Text className="mb-2 text-foreground-muted-dark text-xs font-PoppinsMedium">
              Quick Actions
            </Text>
            <TodoSlider todos={todos} autoPlayInterval={4000} />
          </View>
        )}

        <View className="mt-3">
          <Text className="mb-2 text-foreground-muted-dark text-xs font-PoppinsMedium">
            Available Services
          </Text>
          <View className="w-full bg-background-dark-100 rounded flex flex-row justify-center items-center flex-wrap gap-5 p-4">
            {services.map(({ title, icon }, index) => (
              <TouchableOpacity
                key={index}
                className="flex flex-col items-center gap-1.5 w-[4rem]"
                activeOpacity={0.8}
                onPress={() =>
                  router.push(`/services?serviceId=${title.toLowerCase()}`)
                }
              >
                <View className="bg-foreground-muted-dark/10 p-3 rounded-full">
                  <Ionicons name={icon as any} size={20} color="white" />
                </View>
                <Text
                  className="font-PoppinsMedium text-foreground-muted-dark text-xs capitalize"
                  numberOfLines={1}
                >
                  {title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="mt-5 gap-3">
          <Text className="-mb-1 text-foreground-muted-dark font-PoppinsMedium text-xs">
            Financial Report
          </Text>
          <View className="bg-background-dark-100 rounded p-4">
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-sm font-PoppinsMedium text-foreground-dark">
                Spending Trend
              </Text>
              <Text className="text-[10px] font-PoppinsRegular text-foreground-muted-dark">
                Last 7 months
              </Text>
            </View>
            <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark mb-2">
              ₦
              {SPENDING_LINE_DATA.reduce(
                (s, d) => s + d.value,
                0,
              ).toLocaleString()}{" "}
              total
            </Text>
            <LineChart data={SPENDING_LINE_DATA} />
          </View>

          <View className="bg-background-dark-100 rounded p-4">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-sm font-PoppinsMedium text-foreground-dark">
                Spending Breakdown
              </Text>
              <Text className="text-[10px] font-PoppinsRegular text-foreground-muted-dark">
                This month
              </Text>
            </View>
            <PieChart data={PIE_DATA} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
