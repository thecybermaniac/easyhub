import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { OTPInput } from "@/components/OTPInput";
import { ToastContext } from "@/constants/toast/ToastContext";
import { fetchAPI } from "@/lib/fetch";
import { generateRefCode, hashPin } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { User } from "@/types/type";
import { useSignUp } from "@clerk/expo";
import { router } from "expo-router";
import {
  ChevronLeft,
  Gift,
  LockIcon,
  MailIcon,
  UserIcon,
} from "lucide-react-native";
import React, { useContext, useState } from "react";
import {
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";

const SignUp = () => {
  const { setUser } = useUserStore();
  const { signUp } = useSignUp(); // ← add setActive
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const { showToast } = useContext(ToastContext);

  const [step, setStep] = useState(1); // ← start at 1, not 3
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    inviteCode: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ── Step 1: collect name + email + optional invite code ──────────────────
  async function handleStepOne() {
    const { name, email, password } = formData;
    if (!name || !email || !password) {
      showToast({
        type: "error",
        message: "Please enter your name, email, and password.",
      });
      return;
    }
    setIsLoading(true);

    const { error } = await signUp.password({
      emailAddress: email,
      password: password.trim(),
    });

    if (error) {
      showToast({
        type: "error",
        message: error.message,
        duration: 6000,
      });
      setIsLoading(false);
      return;
    }

    await signUp.verifications.sendEmailCode();

    setIsLoading(false);
    setStep(2);
  }

  // ── Step 2: verify OTP ───────────────────────────────────────────────────
  async function handleStepTwo() {
    if (otp.length < 6) {
      showToast({ type: "error", message: "Please enter the 6-digit code." });
      return;
    }
    setIsLoading(true);
    try {
      await signUp.verifications.verifyEmailCode({ code: otp });
      setStep(3);
    } catch (err: any) {
      showToast({
        type: "error",
        message: err.errors?.[0]?.message ?? err.message,
      });
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 3: set password and complete sign-up ────────────────────────────
  async function handleStepThree() {
    setIsLoading(true);

    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: async ({ session }) => {
          if (session?.currentTask) {
            showToast({
              type: "error",
              message: "Please complete the verification process.",
            });
            return;
          }

          try {
            const userSettings = {
              showBalance: true,
            };

            const hashedPin = await hashPin(pin);

            await fetchAPI("/api/db/create-user", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                id: signUp.createdUserId,
                name: formData.name,
                email: formData.email,
                transactionPin: hashedPin.toString(),
                refCode: generateRefCode(formData.name),
                invitedCode: formData.inviteCode || undefined,
              }),
            });

            const normalizedUserData: User = {
              id: signUp?.createdUserId || "",
              name: formData.name,
              email: formData.email,
              balance: "0.00",
              settings: userSettings,
              invitedCode: formData.inviteCode || undefined,
              refCode: generateRefCode(formData.name),
              $updatedAt: new Date().toISOString(),
            };

            setUser(normalizedUserData);
          } catch (error: any) {
            showToast({
              type: "error",
              message: error.message,
            });
            return;
          } finally {
            setIsLoading(false);
          }
          router.replace("/(root)/(tabs)");
        },
      });
    }
  }

  // ── Back navigation ──────────────────────────────────────────────────────
  function handleBack() {
    if (step === 1) {
      router.back();
    } else {
      setStep((s) => s - 1);
    }
  }

  return (
    <View className="bg-background-dark h-full">
      {/* Header */}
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
        <View className="px-5 mt-8">
          {/* ── Step 1 ── */}
          {step === 1 && (
            <View className="flex flex-col gap-4">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Sign Up
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular mt-1">
                  Already have an account?{" "}
                  <Text
                    onPress={() => router.push("/(auth)/sign-in")}
                    className="text-brand underline font-PoppinsMedium"
                  >
                    Log In
                  </Text>
                </Text>
              </View>
              <CustomInput
                label="Full Name"
                value={formData.name}
                placeholder="Enter your full name"
                icon={UserIcon}
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
              />
              <CustomInput
                label="Email"
                value={formData.email}
                placeholder="Enter your email address"
                icon={MailIcon}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(text) =>
                  setFormData({ ...formData, email: text })
                }
              />
              <CustomInput
                label="Invitation Code"
                value={formData.inviteCode}
                placeholder="Enter invitation code"
                icon={Gift}
                autoCapitalize="characters"
                optional
                onChangeText={(text) =>
                  setFormData({ ...formData, inviteCode: text })
                }
              />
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
              <CustomButton
                disabled={!formData.name || !formData.email || isLoading}
                onPress={() => {
                  Keyboard.dismiss();
                  handleStepOne();
                }}
                label={isLoading ? "Sending code..." : "Continue"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <View className="flex flex-col gap-6">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Verify Your Email
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsMedium mt-1">
                  Enter the 6-digit code sent to your email address to verify
                  ownership.
                </Text>
              </View>
              <OTPInput onChange={(code) => setOtp(code)} />
              <CustomButton
                disabled={otp.length < 6 || isLoading}
                onPress={handleStepTwo}
                label={isLoading ? "Verifying..." : "Verify Email"}
                containerClassName="w-full bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>
          )}

          {/* ── Step 3 ── */}
          {step === 3 && (
            <View className="flex flex-col gap-6">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Set Your PIN
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsMedium mt-1">
                  Create a 6-digit PIN to secure your account. This will be used
                  for quick access and transactions.
                </Text>
              </View>
              <OTPInput
                length={4}
                onChange={(code) => setPin(code)}
                secureTextEntry
              />
              <CustomButton
                disabled={!pin || pin.length < 4 || isLoading}
                onPress={handleStepThree}
                label={isLoading ? "Creating account..." : "Create Account"}
                containerClassName="w-full bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SignUp;
