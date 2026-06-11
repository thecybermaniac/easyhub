import LineChart from "@/components/charts/LineChart";
import PieChart from "@/components/charts/PieChart";
import { PromoSlider } from "@/components/PromoSlider";
import TodoSlider from "@/components/TodoSlider";
import TransactionRow from "@/components/TransactionRow";
import { images } from "@/constants";
import { services } from "@/constants/data";
import { fetchAPI } from "@/lib/fetch";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  History,
  Plus,
  Sparkles,
} from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React, { useState } from "react";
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

const RECENT_TRANSACTIONS = [
  {
    id: "txn_001",
    title: "MTN Airtime",
    subtitle: "Phone: 08012345678",
    amount: -500,
    date: "Today, 2:14 PM",
    type: "debit",
    icon: "phone-portrait-outline",
    iconColor: "#22d3ee",
  },
  {
    id: "txn_002",
    title: "Wallet Funded",
    subtitle: "Via Bank Transfer",
    amount: 5000,
    date: "Yesterday, 9:03 AM",
    type: "credit",
    icon: "wallet-outline",
    iconColor: "#4ade80",
  },
  {
    id: "txn_003",
    title: "AEDC Electricity",
    subtitle: "Meter: 45120093812",
    amount: -3500,
    date: "Jun 04, 11:47 AM",
    type: "debit",
    icon: "flash-outline",
    iconColor: "#f59e0b",
  },
];

const TODOS = [
  {
    id: "todo_001",
    icon: "gift",
    title: "Claim registration bonus",
    description: "New users get a 500 NGN bonus",
    buttonLabel: "claim",
    onPress: () => {},
  },
  {
    id: "todo_002",
    icon: "shield-checkmark",
    title: "Secure your account",
    description: "Set up a transaction PIN",
    buttonLabel: "go",
    onPress: () => {},
  },
  {
    id: "todo_003",
    icon: "person-add",
    title: "Refer a friend",
    description: "Earn 200 NGN per referral",
    buttonLabel: "go",
    onPress: () => {},
  },
];

const HomeScreen = () => {
  const { user, setUser } = useUserStore();
  const [showBalance, setShowBalance] = useState(
    user?.settings.showBalance ?? true,
  );

  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const getUserName = (name: string | undefined) => {
    return name?.split(" ")[0];
  };

  const balanceToggle = async () => {
    try {
      setShowBalance(!showBalance);

      await fetchAPI("/api/db/update-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user?.id,
          settings: JSON.stringify({
            showBalance: !showBalance,
          }),
        }),
      });

      setUser((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          settings: {
            showBalance: !showBalance,
          },
        };
      });

      console.log("Balance toggle success");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <View className="flex flex-row justify-between items-center p-4">
        <View className="flex-row items-center gap-1.5">
          <Image
            source={user?.avatar ? { uri: user.avatar } : images.defaultProfile}
            className="w-10 h-10 rounded-full border-2 border-border"
            resizeMode="cover"
          />
          <View>
            <Text className="text-foreground-dark text-base font-PoppinsMedium">
              Welcome, {getUserName(user?.name)}
            </Text>
            <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs">
              Have bills to pay today?
            </Text>
          </View>
        </View>
        <TouchableOpacity activeOpacity={0.8} className="relative">
          <Bell color={isDarkMode ? "white" : "black"} size={20} />
          <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 flex items-center justify-center" />
        </TouchableOpacity>
      </View>

      <ScrollView className="h-full px-4">
        {/* Balance Card @start */}
        <View className="w-full bg-brand px-4 py-6 rounded flex flex-col gap-8 overflow-hidden">
          {/* Texture overlay - decorative circles */}
          <View className="absolute inset-0 overflow-hidden">
            <View className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
            <View className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white/5" />
            <View className="absolute top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
            <View className="absolute top-2 left-1/2 w-20 h-20 rounded-full bg-white/[0.03]" />
          </View>

          {/* Content */}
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
        {/* Balance Card @end */}

        <View className="mt-4">
          <TodoSlider todos={TODOS} autoPlayInterval={4000} />
        </View>

        <View className="mt-4">
          <View className="w-full bg-background-dark-100 rounded flex flex-col justify-center items-center flex-wrap px-5 gap-y-5 gap-x-8 h-48">
            {services.map(({ title, icon }, index) => (
              <TouchableOpacity
                key={index}
                className="flex flex-col items-center gap-1.5 w-18"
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

        <View className="bg-brand/20 p-4 rounded border border-brand mt-4">
          <View className="flex-row items-center mb-2">
            <View className="flex-row items-center gap-1">
              <Sparkles size={14} color="white" />
              <Text className="font-PoppinsMedium text-foreground-dark mt-1">
                AI Insight
              </Text>
            </View>
          </View>
          <Text className="text-foreground-muted-dark text-[12px] font-PoppinsRegular">
            You spent{" "}
            <Text style={{ color: "#6ee7b7", fontFamily: "PoppinsMedium" }}>
              ₦19,800
            </Text>{" "}
            in May — your highest month. Data purchases make up{" "}
            <Text style={{ color: "#6ee7b7", fontFamily: "PoppinsMedium" }}>
              28%
            </Text>{" "}
            of your spend. A data bundle plan could save you up to{" "}
            <Text style={{ color: "#6ee7b7", fontFamily: "PoppinsMedium" }}>
              ₦2,400/month
            </Text>
            .
          </Text>
        </View>

        <View className="mt-4 gap-3">
          {/* Spending Trend - Line Chart */}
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

        {/* ── Transaction History @start ────────────────────────────────────── */}
        <View className="mt-4 bg-background-dark-100 rounded p-4">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-sm font-PoppinsMedium text-foreground-dark">
              Recent Transactions
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              className="flex-row items-center gap-0.5"
              onPress={() => {}}
            >
              <Text className="text-xs font-PoppinsMedium text-foreground-muted-dark">
                See all
              </Text>
              <ChevronRight size={12} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View className="mt-1">
            {RECENT_TRANSACTIONS.map((txn, index) => (
              <React.Fragment key={txn.id}>
                <TransactionRow txn={txn} />
                {index < RECENT_TRANSACTIONS.length - 1 && (
                  <View className="h-px bg-border/30" />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
        {/* ── Transaction History @end ──────────────────────────────────────── */}

        <View className="mt-4">
          <PromoSlider
            images={[
              {
                id: "1",
                local: images.promo1,
              },
              {
                id: "2",
                local: images.promo2,
              },
              {
                id: "3",
                local: images.promo3,
              },
            ]}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
