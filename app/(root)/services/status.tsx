import CustomButton from "@/components/CustomButton";
import { services } from "@/constants/data";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Check, X } from "lucide-react-native";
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
  <View className="bg-brand h-16 w-16 flex-row justify-center items-center rounded-full">
    <Check size={34} color="white" />
  </View>
);

const ErrorIcon = () => (
  <View className="bg-red-500 h-20 w-20 flex-row justify-center items-center rounded-full">
    <X size={34} color="white" />
  </View>
);

export default function ServicesStatusScreen() {
  const { status, amount, message, service } = useLocalSearchParams<{
    status: "success" | "failed";
    amount?: string;
    message?: string;
    service?: string;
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
    <SafeAreaView className="flex-1 bg-background-dark">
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
          className="bg-white dark:bg-background-dark-100 rounded overflow-hidden shadow-xl h-full"
        >
          {/* Illustration Section */}
          <View className="items-center mt-8 pb-6">
            {isSuccess ? <SuccessIcon /> : <ErrorIcon />}
          </View>

          {/* Status Header */}
          <View className="items-center px-8">
            <Text className="text-xl font-PoppinsSemiBold text-foreground-dark mb-2 capitalize w-full text-center">
              {isSuccess
                ? `${service} purchase successful`
                : `${service} purchase failed`}
            </Text>
            <Text className="text-center text-foreground-muted-dark font-PoppinsRegular leading-5">
              {isSuccess
                ? message
                : "We encountered an issue while processing your transaction."}
            </Text>
          </View>

          {/* Amount Section with Side Notches */}
          <View className="relative mt-8 py-6 items-center">
            {/* The Notches (Ticket Look) */}
            <View className="absolute left-[-15] top-8 w-8 h-8 rounded-full bg-background-dark" />
            <View className="absolute right-[-15] top-8 w-8 h-8 rounded-full bg-background-dark" />

            <Text className="text-foreground-muted-dark font-PoppinsMedium text-xs uppercase tracking-widest mb-1">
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
              <View key={i} className="w-2 h-[1px] bg-border mx-1" />
            ))}
          </View>

          {/* Footer Info / Recipient Section */}
          <View className="px-8 pb-10">
            <Text className="text-foreground-dark font-PoppinsMedium text-xs mb-3">
              Explore Other Services
            </Text>

            <View className="flex-row flex-wrap justify-between">
              {services
                .filter(
                  (item) =>
                    item.title.toLowerCase() !== service?.toLowerCase() &&
                    item.title.toLowerCase() !== "airtime2cash",
                )
                .slice(0, 6)
                .map((item) => (
                  <TouchableOpacity
                    key={item.title}
                    activeOpacity={0.7}
                    className="w-[31%] mb-3 items-center justify-center bg-background dark:bg-background-dark rounded py-4"
                    onPress={() =>
                      router.replace({
                        pathname: "/(root)/services",
                        params: { serviceId: item.title },
                      })
                    }
                  >
                    <View className="w-10 h-10 rounded bg-border/20 items-center justify-center mb-2">
                      <Ionicons
                        name={item.icon as any}
                        color="white"
                        size={20}
                      />
                    </View>
                    <Text
                      className="text-foreground-muted-dark font-PoppinsMedium text-xs capitalize"
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                ))}
            </View>

            {/* Main Action Button */}
            <CustomButton
              label="Complete"
              containerClassName="mt-8 rounded bg-brand"
              textClassName="text-white"
              onPress={() => router.push("/(root)/(tabs)")}
            />

            {/* Secondary Action */}
            <TouchableOpacity
              activeOpacity={0.7}
              className="items-center justify-center py-6"
              onPress={() =>
                router.replace({
                  pathname: "/(root)/services",
                  params: { serviceId: service },
                })
              }
            >
              <Text
                className="text-[14px] font-PoppinsMedium text-foreground-muted-dark capitalize"
                numberOfLines={1}
              >
                {isSuccess ? `Purchase More ${service}` : "Try Again"}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
