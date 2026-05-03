import CustomButton from "@/components/CustomButton";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUp, Check, X } from "lucide-react-native";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// --- Custom SVGs for Success/Error States ---

const SuccessIcon = () => (
  <View className="bg-green-500 h-20 w-20 flex-row justify-center items-center rounded-full">
    <Check size={34} color="white" />
  </View>
);

const ErrorIcon = () => (
  <View className="bg-red-500 h-20 w-20 flex-row justify-center items-center rounded-full">
    <X size={34} color="white" />
  </View>
);

export default function PaymentStatusScreen() {
  const { status, amount, message } = useLocalSearchParams<{
    status: "success" | "failed";
    amount?: string;
    message?: string;
  }>();

  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const isSuccess = status === "success";

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-brandDark">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "flex-start",
          padding: 20,
        }}
      >
        {/* Main Receipt Card */}
        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          className="bg-white dark:bg-background-dark rounded-[30px] overflow-hidden shadow-xl h-full"
        >
          {/* Illustration Section */}
          <View className="items-center pt-10 pb-6">
            {isSuccess ? <SuccessIcon /> : <ErrorIcon />}
          </View>

          {/* Status Header */}
          <View className="items-center px-8">
            <Text className="text-2xl font-PoppinsSemiBold text-black dark:text-white mb-2">
              {isSuccess ? "Deposit Success" : "Deposit Failed"}
            </Text>
            <Text className="text-center text-foregroundMuted dark:text-primary-foregroundMuted font-PoppinsRegular leading-5">
              {isSuccess
                ? `Your money has been successfully processed for your account funding.`
                : message ||
                  "We encountered an issue while processing your transaction."}
            </Text>
          </View>

          {/* Amount Section with Side Notches */}
          <View className="relative mt-8 py-6 items-center">
            {/* The Notches (Ticket Look) */}
            <View className="absolute left-[-15] top-8 w-8 h-8 rounded-full bg-[#F5EFE6] dark:bg-[#0F1117]" />
            <View className="absolute right-[-15] top-8 w-8 h-8 rounded-full bg-[#F5EFE6] dark:bg-[#0F1117]" />

            <Text className="text-foregroundMuted dark:text-primary-foregroundMuted font-PoppinsMedium text-xs uppercase tracking-widest mb-1">
              Total Amount
            </Text>
            <Text className="text-4xl font-RobotoBold text-black dark:text-white">
              ₦
              {amount
                ? parseFloat(amount).toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                    minimumFractionDigits: 2,
                  })
                : "0.00"}
            </Text>
          </View>

          {/* Dashed Separator */}
          <View className="flex-row justify-center overflow-hidden h-[1px] mx-8 mb-8">
            {[...Array(20)].map((_, i) => (
              <View
                key={i}
                className="w-2 h-[1px] bg-gray-300 dark:bg-gray-700 mx-1"
              />
            ))}
          </View>

          {/* Footer Info / Recipient Section */}
          <View className="px-8 pb-10">
            <Text className="text-gray-400 font-PoppinsMedium text-xs mb-2">
              Transaction Info
            </Text>
            <View className="flex-row items-center bg-background dark:bg-background-brandDark p-4 rounded">
              <View className="w-10 h-10 rounded-full bg-[#065f46] items-center justify-center">
                <ArrowUp color="white" size={20} />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-black dark:text-white font-PoppinsSemiBold text-sm">
                  Funding Wallet
                </Text>
                <Text className="text-foregroundMuted dark:text-primary-foregroundMuted text-xs font-PoppinsRegular mt-1">
                  Paystack Secure Channel
                </Text>
              </View>
            </View>

            {/* Main Action Button */}
            <CustomButton
              label="Done"
              containerClassName="mt-8 rounded bg-brand"
              textClassName="text-white"
              onPress={() => router.push("/(root)/(tabs)")}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              className="items-center justify-center py-5"
              onPress={() =>
                router.replace({
                  pathname: "/(root)/fund",
                })
              }
            >
              <Text className="text-[14px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                {isSuccess ? "Deposit More" : "Try again"}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
