import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { LOGO } from "@/constants";
import { ToastContext } from "@/constants/toast/ToastContext";
import {
  markSessionActive,
  saveLoginPreference,
  stampLastActive,
} from "@/lib/auth";
import { maskEmail } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { useSignIn, useSSO } from "@clerk/expo";
import { router } from "expo-router";
import { ChevronLeft, LockIcon, MailIcon } from "lucide-react-native";
import React, { useContext, useState } from "react";
import {
  Image,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

const SignIn = () => {
  const { user } = useUserStore();
  const { signIn } = useSignIn();
  const { startSSOFlow } = useSSO();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const { showToast } = useContext(ToastContext);

  // If there's a cached user, start in "returning user" mode
  const [isReturningUser, setIsReturningUser] = useState(!!user);
  const [formData, setFormData] = useState({
    email: user?.email ?? "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // ── Shared sign-in finalization ───────────────────────────────────────────
  async function finalizeSignIn() {
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: async ({ session }) => {
          if (session?.currentTask) {
            showToast({ type: "error", message: "Sign-in failed." });
            return;
          }
          markSessionActive();
          await stampLastActive();
          if (user?.login_preference) {
            await saveLoginPreference(user.login_preference);
          }
          setIsLoading(false);
          router.replace("/(root)/(tabs)");
        },
      });
    }
  }

  // ── Returning user: password only ────────────────────────────────────────
  async function handleReturningSignIn() {
    if (!formData.password) {
      showToast({ type: "error", message: "Please enter your password." });
      return;
    }
    Keyboard.dismiss();
    setIsLoading(true);
    try {
      const { error } = await signIn.password({
        emailAddress: user!.email,
        password: formData.password,
      });
      if (error) {
        showToast({ type: "error", message: error.message });
        setIsLoading(false);
        return;
      }
      await finalizeSignIn();
    } catch (err: any) {
      showToast({
        type: "error",
        message: err.errors?.[0]?.message ?? err.message,
      });
      setIsLoading(false);
    }
  }

  // ── New user: email + password ────────────────────────────────────────────
  async function handleStandardSignIn() {
    if (!formData.email || !formData.password) {
      showToast({
        type: "error",
        message: "Please enter your email and password.",
      });
      return;
    }
    Keyboard.dismiss();
    setIsLoading(true);
    try {
      const { error } = await signIn.password({
        emailAddress: formData.email,
        password: formData.password,
      });
      if (error) {
        showToast({ type: "error", message: error.message });
        setIsLoading(false);
        return;
      }
      await finalizeSignIn();
    } catch (err: any) {
      showToast({
        type: "error",
        message: err.errors?.[0]?.message ?? err.message,
      });
      setIsLoading(false);
    }
  }

  const handleBack = () => {
    if (user) {
      setIsReturningUser(true);
    } else {
      router.back();
    }
  };

  // ── Returning user UI ─────────────────────────────────────────────────────
  if (isReturningUser && user) {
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
                    {user.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text className="text-2xl font-PoppinsSemiBold text-foreground-dark">
                {user.name}
              </Text>
              <Text className="text-sm font-PoppinsRegular text-foreground-muted-dark mt-1">
                {maskEmail(user.email)}
              </Text>
            </View>

            {/* Password input */}
            <View className="flex flex-col gap-3">
              <View className="relative">
                <CustomInput
                  label="Password"
                  value={formData.password}
                  placeholder="••••••••"
                  icon={LockIcon}
                  secureTextEntry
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
                setFormData({ email: "", password: "" });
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
      <View className="bg-brand h-24 overflow-hidden">
        {/* Back button */}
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
              Don't have an account?{" "}
              <Text
                onPress={() => router.push("/(auth)/sign-up")}
                className="text-brand underline font-PoppinsMedium"
              >
                Sign Up
              </Text>
            </Text>
          </View>

          <View className="mt-6">
            <View className="flex flex-col gap-3">
              <CustomInput
                label="Email"
                value={formData.email}
                placeholder="john.doe@example.com"
                icon={MailIcon}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(text) =>
                  setFormData({ ...formData, email: text })
                }
              />
              <View className="relative">
                <CustomInput
                  label="Password"
                  value={formData.password}
                  placeholder="••••••••"
                  icon={LockIcon}
                  secureTextEntry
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
                  <Text className="text-foregroundMuted dark:text-primary-foreground/50 underline font-PoppinsMedium text-sm">
                    Forgotten Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <CustomButton
                disabled={!formData.email || !formData.password || isLoading}
                onPress={handleStandardSignIn}
                label={isLoading ? "Signing In..." : "Sign In"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default SignIn;
