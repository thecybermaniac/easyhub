import { images } from "@/constants";
import { settingsCategories } from "@/constants/data";
import { fetchAPI } from "@/lib/fetch";
import { getTier } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { useAuth } from "@clerk/expo";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  BadgeCheck,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
} from "lucide-react-native";
import React, { useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

const ProfileScreen = () => {
  const { user, setUser } = useUserStore();
  // const { signOut } = useAuth();
  const tier = getTier("silver");
  const [showBalance, setShowBalance] = useState(
    user?.settings?.showBalance ?? true,
  );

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

  // const handleLogout = async () => {
  //   await signOut();
  //   router.push("/(auth)/sign-in");
  // };
  return (
    <View className="bg-background-dark flex-1">
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <LinearGradient
          colors={["#065f46", "transparent"]}
          className="absolute h-64 w-full"
        />
        <View className="mt-12 mx-4 mb-4 flex-row justify-between items-start">
          <View className="flex-row items-center gap-2">
            <Image
              source={
                user?.avatar ? { uri: user.avatar } : images.defaultProfile
              }
              className="w-14 h-14 rounded-full border-2 border-border"
              resizeMode="cover"
            />
            <View>
              <Text className="text-foreground-dark font-PoppinsSemiBold text-lg">
                {user?.name}
              </Text>
              <View className="flex-row items-center gap-1">
                <BadgeCheck fill="#065f46" color={tier.color} size={20} />
                <Text className="text-foreground-muted-dark font-PoppinsRegular tracking-wider mt-0.5">
                  {tier.label} Tier
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity activeOpacity={0.8} className="mt-1">
            <Headphones color="white" size={20} />
            <Text className="font-PoppinsMedium text-brand-foreground text-xs">
              Help
            </Text>
          </TouchableOpacity>
        </View>

        <View className="px-4">
          <View className="flex-row items-center gap-1">
            <Text className="text-brand-foreground font-PoppinsRegular mt-1">
              Total Balance
            </Text>
            <TouchableOpacity onPress={balanceToggle} activeOpacity={0.8}>
              {showBalance ? (
                <Eye size={18} color="#f8f8f880" />
              ) : (
                <EyeOff size={18} color="#f8f8f880" />
              )}
            </TouchableOpacity>
          </View>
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

        <View className="flex-col bg-background-dark-100 rounded mx-4 mt-8">
          {settingsCategories.map((set, index) => {
            const Icon = set.icon;
            return (
              <React.Fragment key={index}>
                <TouchableOpacity
                  className="flex-row justify-between items-center p-4 gap-2"
                  activeOpacity={0.8}
                  onPress={() => router.push(`/settings?id=${set.id}`)}
                >
                  <View className="flex-row items-start gap-4">
                    <Icon color="#065f46" size={20} />
                    <View>
                      <Text className="text-foreground-dark font-PoppinsMedium capitalize">
                        {set.title}
                      </Text>
                      <Text className="text-foreground-muted-dark text-xs font-PoppinsRegular max-w-[250px]">
                        {set.description}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity>
                    <ChevronRight color="#6b7280" size={15} />
                  </TouchableOpacity>
                </TouchableOpacity>
                {index < settingsCategories.length - 1 && (
                  <View className="w-full h-px bg-border/10" />
                )}
              </React.Fragment>
            );
          })}
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          className="bg-transparent flex-row justify-center items-center h-12 mt-10"
          onPress={() => router.back()}
        >
          <Text className="text-red-500 font-PoppinsMedium">Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
