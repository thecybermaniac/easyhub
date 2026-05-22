import { PromoSlider } from "@/components/PromoSlider";
import TodoCard from "@/components/TodoCard";
import { images } from "@/constants";
import { services } from "@/constants/data";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Bell, Eye, EyeOff, History, Plus } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
      const settingsUpdate = {
        showBalance: !showBalance,
        darkMode: isDarkMode,
      };

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.$id!,
        data: {
          settings: JSON.stringify(settingsUpdate),
        },
      });

      setUser((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          settings: {
            showBalance: !showBalance,
            darkMode: isDarkMode,
          },
        };
      });

      console.log("Balance toggle success");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <View className="flex flex-row justify-between items-center py-4 px-5">
        <View className="flex-col items-start gap-1">
          <Text className="text-primary dark:text-primary-foreground text-lg font-PoppinsSemiBold">
            Hi, {getUserName(user?.name)}
          </Text>
          <Text className="text-primary-foregroundMuted font-PoppinsRegular text-xs">
            What bills do you want to pay today?
          </Text>
        </View>
        <View className="flex flex-row items-center gap-4">
          <TouchableOpacity activeOpacity={0.8} className="relative">
            <Bell color={isDarkMode ? "white" : "black"} size={20} />
            <View className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 flex items-center justify-center" />
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView className="h-full px-5">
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
                Wallet Balance
              </Text>
              {showBalance ? (
                <Text className="text-3xl text-primary-foreground font-RobotoBold">
                  ₦
                  {Number(user?.balance || 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              ) : (
                <Text className="text-3xl text-primary-foreground font-RobotoBold">
                  •••••••
                </Text>
              )}
            </View>
            <TouchableOpacity onPress={balanceToggle} activeOpacity={0.8}>
              {showBalance ? (
                <EyeOff size={20} color="#f8f8f880" />
              ) : (
                <Eye size={20} color="#f8f8f880" />
              )}
            </TouchableOpacity>
          </View>

          <View className="flex flex-row gap-1">
            <TouchableOpacity
              className="flex flex-row items-center gap-1 bg-emerald-500/50 px-3 py-2 rounded-full"
              activeOpacity={0.8}
              onPress={() => router.push("/(root)/fund")}
            >
              <Plus size={12} color="#f8f8f880" />
              <Text className="text-xs text-[#f8f8f880] font-PoppinsMedium">
                Fund
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex flex-row items-center gap-1 bg-emerald-500/50 px-3 py-2 rounded-full"
              activeOpacity={0.8}
            >
              <History size={12} color="#f8f8f880" />
              <Text className="text-xs text-[#f8f8f880] font-PoppinsMedium">
                History
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Balance Card @end */}

        <View className="mt-4">
          <TodoCard
            icon="key"
            title="Set transaction PIN"
            description="Secure your account with a transaction PIN"
            isDarkMode={isDarkMode}
            onPress={() => {}}
          />
        </View>

        <View className="mt-4">
          <View className="w-full bg-white dark:bg-background-dark rounded flex-row justify-center items-center flex-wrap px-6 py-4 gap-y-8 gap-x-12">
            {services.map(({ title, icon }, index) => (
              <TouchableOpacity
                key={index}
                className="flex flex-col items-center gap-2"
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/(root)/services",
                    params: { serviceId: title.toLowerCase() },
                  })
                }
              >
                <Ionicons
                  name={icon as any}
                  size={20}
                  color={isDarkMode ? "white" : "black"}
                />
                <Text className="font-PoppinsMedium text-foreground dark:text-primary-foreground capitalize">
                  {title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="mt-4">
          <TodoCard
            icon="gift"
            title="Claim referral bonus"
            description="Enter invitation code to claim bonus."
            isDarkMode={isDarkMode}
            onPress={() => {}}
          />
        </View>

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
