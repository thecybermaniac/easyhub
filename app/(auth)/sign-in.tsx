import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { LOGO } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import { formatPhoneNumber, normalizeNumber } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import * as Device from "expo-device";
import { router } from "expo-router";
import { ChevronLeft, LockIcon } from "lucide-react-native";
import React, { useContext, useState } from "react";
import {
  Image,
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

const SignIn = () => {
  const { user } = useUserStore();
  const { signIn } = useAuth();
  const { showToast } = useContext(ToastContext);

  // If there's a cached user, start in "returning user" mode
  const [isReturningUser, setIsReturningUser] = useState(!!user?.phone);
  const [formData, setFormData] = useState({
    phone: user?.phone ?? "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // ── Shared login call ─────────────────────────────────────────────────────
  async function performLogin(phone: string, password: string) {
    Keyboard.dismiss();
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          password,
          device_name: Device.modelName ?? "Unknown Device",
          platform: Platform.OS,
        }),
      });

      const raw = await res.text();
      const data = JSON.parse(raw);

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Invalid credentials",
        });
        return;
      }

      const preference = data.login_preference ?? "remember_me";
      await signIn(data.token, preference);

      router.replace("/(root)/(tabs)");
    } catch (err) {
      console.log(err);
      showToast({ type: "error", message: "Network error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  }

  // ── Returning user: password only ────────────────────────────────────────
  async function handleReturningSignIn() {
    if (!formData.password) {
      showToast({ type: "error", message: "Please enter your password." });
      return;
    }
    await performLogin(user!.phone, formData.password);
  }

  // ── New / switched user: phone + password ────────────────────────────────
  async function handleStandardSignIn() {
    if (!formData.phone || !formData.password) {
      showToast({
        type: "error",
        message: "Please enter your phone number and password.",
      });
      return;
    }
    await performLogin(normalizeNumber(formData.phone), formData.password);
  }

  const handleBack = () => {
    if (user?.phone) {
      setIsReturningUser(true);
    } else {
      router.back();
    }
  };

  // ── Returning user UI ─────────────────────────────────────────────────────
  if (isReturningUser && user?.phone) {
    return (
      <SafeAreaView className="bg-background-dark h-full">
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="py-6 px-5 w-full">
            <Image
              source={LOGO.dark}
              resizeMode="contain"
              className="w-20 h-20 mx-auto"
            />
            {/* Avatar + name */}
            <View className="items-center mt-8 mb-14">
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-20 h-20 rounded-full mb-3"
                />
              ) : (
                <View className="w-20 h-20 rounded-full bg-border/50 items-center justify-center mb-3">
                  <Text className="text-white text-3xl font-PoppinsSemiBold">
                    {(user.name ?? user.phone).charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text className="text-2xl font-PoppinsSemiBold text-foreground-dark">
                {user.name ?? "Welcome back"}
              </Text>
              <Text className="text-sm font-PoppinsRegular text-foreground-muted-dark mt-1">
                {formatPhoneNumber(user.phone)}
              </Text>
            </View>

            {/* Password input */}
            <View className="flex flex-col gap-3">
              <View className="relative">
                <CustomInput
                  label="Password"
                  value={formData.password}
                  placeholder="••••••"
                  icon={LockIcon}
                  secureTextEntry
                  keyboardType="number-pad"
                  maxLength={6}
                  onChangeText={(text) =>
                    setFormData({ ...formData, password: text })
                  }
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  className="absolute top-0 right-1"
                  onPress={() =>
                    router.push("/(auth)/password-reset/forgot-password")
                  }
                >
                  <Text className="text-foreground-muted-dark underline font-PoppinsMedium text-sm">
                    Forgotten Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <CustomButton
                disabled={!formData.password || isLoading}
                onPress={handleReturningSignIn}
                label={isLoading ? "Signing In..." : "Sign In"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>

            {/* Switch account */}
            <TouchableOpacity
              activeOpacity={0.7}
              className="mt-6 mx-auto"
              onPress={() => {
                setIsReturningUser(false);
                setFormData({ phone: "", password: "" });
              }}
            >
              <Text className="text-foreground-muted-dark underline font-PoppinsMedium text-sm text-center">
                Switch Account
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Standard sign-in UI ───────────────────────────────────────────────────
  return (
    <View className="bg-background-dark h-full">
      <View className="bg-brand h-40 overflow-hidden">
        <TouchableOpacity
          onPress={handleBack}
          className="absolute top-10 left-4 z-10 p-2 bg-gray-600/50 border border-gray-500 rounded-full"
        >
          <ChevronLeft color="white" size={20} />
        </TouchableOpacity>

        <Svg
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          width="100%"
          height="100%"
          viewBox="0 0 400 208"
          preserveAspectRatio="xMidYMid slice"
        >
          <Circle cx="320" cy="-20" r="160" fill="rgba(255,255,255,0.05)" />
          <Circle cx="-40" cy="200" r="120" fill="rgba(255,255,255,0.05)" />
          <Circle cx="200" cy="180" r="60" fill="rgba(255,255,255,0.04)" />
          <Circle
            cx="350"
            cy="208"
            r="100"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
          <Circle
            cx="350"
            cy="208"
            r="140"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
          <Circle
            cx="0"
            cy="0"
            r="80"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
        </Svg>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }}
      >
        <View className="mt-8 px-5">
          <View className="pb-5">
            <Text className="text-white text-2xl font-PoppinsSemiBold">
              Welcome Back
            </Text>
            <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular mt-1">
              Access your account by signing in with your phone number and
              password.
            </Text>
          </View>

          <View className="mt-6">
            <View className="flex flex-col gap-3">
              <CustomInput
                label="Phone Number"
                value={formData.phone}
                placeholder="Enter your phone number"
                phoneField
                keyboardType="number-pad"
                autoCapitalize="none"
                maxLength={11}
                onChangeText={(text) =>
                  setFormData({ ...formData, phone: normalizeNumber(text) })
                }
              />
              <View className="relative mt-2">
                <CustomInput
                  label="Password"
                  value={formData.password}
                  placeholder="••••••"
                  icon={LockIcon}
                  secureTextEntry
                  keyboardType="number-pad"
                  maxLength={6}
                  onChangeText={(text) =>
                    setFormData({ ...formData, password: text })
                  }
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  className="absolute top-0 right-1"
                  onPress={() =>
                    router.push("/(auth)/password-reset/forgot-password")
                  }
                >
                  <Text className="text-brand font-PoppinsMedium text-[13px]">
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <CustomButton
                disabled={!formData.phone || !formData.password || isLoading}
                onPress={handleStandardSignIn}
                label={isLoading ? "Signing In..." : "Sign In"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />

              <TouchableOpacity
                className="w-28 mx-auto mt-6"
                onPress={() => router.push("/(auth)/sign-up")}
                activeOpacity={0.8}
              >
                <Text className="text-foreground-muted-dark underline font-PoppinsMedium text-center">
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default SignIn;
