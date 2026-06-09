import CustomButton from "@/components/CustomButton";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUp, Check, CreditCard, X } from "lucide-react-native";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SuccessIcon = () => (
  <View className="bg-brand h-20 w-20 flex-row justify-center items-center rounded-full">
    <Check size={34} color="white" />
  </View>
);

const ErrorIcon = () => (
  <View className="bg-red-500 h-20 w-20 flex-row justify-center items-center rounded-full">
    <X size={34} color="white" />
  </View>
);

const CardLinkedIcon = () => (
  <View className="bg-blue-500 h-20 w-20 flex-row justify-center items-center rounded-full">
    <CreditCard size={34} color="white" />
  </View>
);

export default function PaymentStatusScreen() {
  const { status, amount, message, last4, bank, cardType, method } =
    useLocalSearchParams<{
      status: "success" | "failed" | "card_linked";
      amount?: string;
      message?: string;
      method?: "saved_card" | "checkout";
      // card_linked extras
      last4?: string;
      bank?: string;
      cardType?: string;
    }>();

  const isSuccess = status === "success";
  const isCardLinked = status === "card_linked";
  const isFailed = status === "failed";
  const usedSavedCard = method === "saved_card";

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

  const title = isSuccess
    ? "Deposit Success"
    : isCardLinked
      ? "Card Linked"
      : "Deposit Failed";

  const subtitle = isSuccess
    ? "Your money has been successfully processed for your account funding."
    : isCardLinked
      ? `Your ${bank ?? ""} ${(cardType ?? "").replace("_", " ")} card ending in ${last4 ?? "****"} has been saved. You can now use it for quick deposits.`
      : message || "We encountered an issue while processing your transaction.";

  // ── Transaction info row config ──────────────────────────────────────────
  const txIcon =
    isCardLinked || usedSavedCard ? (
      <CreditCard color="white" size={20} />
    ) : (
      <ArrowUp color="white" size={20} />
    );

  const txTitle = isCardLinked
    ? "Card Tokenization"
    : usedSavedCard
      ? `Saved card **** ${last4 ?? ""}`
      : "Funding Wallet";

  const txSubtitle = isCardLinked
    ? "Paystack Secure Channel"
    : usedSavedCard
      ? `${bank ?? ""} ${(cardType ?? "").replace("_", " ")} card · Paystack`
      : "Paystack Secure Channel";

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "flex-start",
          padding: 20,
        }}
      >
        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          className="bg-background-dark-100 rounded overflow-hidden shadow-xl h-full"
        >
          {/* Icon */}
          <View className="items-center pt-10 pb-6">
            {isSuccess && <SuccessIcon />}
            {isCardLinked && <CardLinkedIcon />}
            {isFailed && <ErrorIcon />}
          </View>

          {/* Header */}
          <View className="items-center px-8">
            <Text className="text-2xl font-PoppinsSemiBold text-black dark:text-white mb-2">
              {title}
            </Text>
            <Text className="text-center text-foregroundMuted dark:text-primary-foregroundMuted font-PoppinsRegular leading-5">
              {subtitle}
            </Text>
          </View>

          {/* Amount — only for deposit success */}
          {isSuccess && (
            <View className="relative mt-8 py-6 items-center">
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
          )}

          {/* Card details chip — card_linked only */}
          {isCardLinked && (
            <View className="mx-8 mt-8 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 flex-row items-center gap-3">
              <View className="bg-blue-500/10 p-2 rounded-full">
                <CreditCard size={18} color="#3b82f6" />
              </View>
              <View>
                <Text className="text-black dark:text-white font-PoppinsSemiBold text-sm capitalize">
                  {bank} {(cardType ?? "").replace("_", " ")} card
                </Text>
                <Text className="text-foregroundMuted dark:text-primary-foregroundMuted text-xs font-PoppinsRegular mt-0.5">
                  **** **** **** {last4}
                </Text>
              </View>
            </View>
          )}

          {/* Dashed separator */}
          <View className="flex-row justify-center overflow-hidden h-[1px] mx-8 mb-8 mt-8">
            {[...Array(20)].map((_, i) => (
              <View
                key={i}
                className="w-2 h-[1px] bg-gray-300 dark:bg-gray-700 mx-1"
              />
            ))}
          </View>

          {/* Footer */}
          <View className="px-8 pb-10">
            <Text className="text-gray-400 font-PoppinsMedium text-xs mb-2">
              Transaction Method
            </Text>
            <View className="flex-row items-center bg-background-dark p-4 rounded">
              <View className="w-10 h-10 rounded-full bg-[#065f46] items-center justify-center">
                {txIcon}
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-black dark:text-white font-PoppinsSemiBold text-sm capitalize">
                  {txTitle}
                </Text>
                <Text className="text-foregroundMuted dark:text-primary-foregroundMuted text-xs font-PoppinsRegular mt-1 capitalize">
                  {txSubtitle}
                </Text>
              </View>
            </View>

            <CustomButton
              label="Done"
              containerClassName="mt-8 rounded bg-brand"
              textClassName="text-white"
              onPress={() => router.push("/(root)/(tabs)")}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              className="items-center justify-center py-5"
              onPress={() => router.replace({ pathname: "/(root)/fund" })}
            >
              <Text className="text-[14px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                {isSuccess
                  ? "Deposit More"
                  : isCardLinked
                    ? "Fund Account"
                    : "Try again"}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
