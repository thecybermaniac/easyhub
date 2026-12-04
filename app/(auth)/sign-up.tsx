import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { OTPInput } from "@/components/OTPInput";
import TermsPrivacyModal from "@/components/TermsPrivacyModal";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import { formatPhoneNumber, normalizeNumber } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import * as Device from "expo-device";
import { router } from "expo-router";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const RESEND_COOLDOWN_SECONDS = 60;

const SignUp = () => {
  const { signIn } = useAuth();
  const { showToast } = useContext(ToastContext);
  const { setUser } = useUserStore();

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [legalModalVisible, setLegalModalVisible] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<"terms" | "privacy">(
    "terms",
  );

  function openLegalModal(tab: "terms" | "privacy") {
    setLegalModalTab(tab);
    setLegalModalVisible(true);
  }

  // ── Countdown ticker ──────────────────────────────────────────────────────
  useEffect(() => {
    if (resendCooldown <= 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [resendCooldown > 0]);

  const startCooldown = () => setResendCooldown(RESEND_COOLDOWN_SECONDS);

  // ── Step 1: Send phone OTP ───────────────────────────────────────────────
  async function handleStepOne() {
    Keyboard.dismiss();
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/send-phone-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formatPhoneNumber(phone) }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Failed to send OTP",
        });
        console.log("Error sending OTP:", data.detail ?? data.error);
        return;
      }

      startCooldown();
      setStep(2);
    } catch (error) {
      console.log(error);
      showToast({ type: "error", message: "Network error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 2: Verify phone OTP ─────────────────────────────────────────────
  async function handleStepTwo() {
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/verify-phone-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formatPhoneNumber(phone),
          code: phoneOtp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Invalid or expired OTP",
        });
        return;
      }

      setStep(3);
    } catch {
      showToast({ type: "error", message: "Network error. Please try again." });
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 3: Complete signup ──────────────────────────────────────────────
  async function handleStepThree() {
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/complete-signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formatPhoneNumber(phone),
          password,
          device_name: Device.modelName ?? "Unknown Device",
          platform: Platform.OS,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({ type: "error", message: data.error ?? "Signup failed" });
        return;
      }

      setUser((prev) =>
        prev ? { ...prev, phone: formatPhoneNumber(phone) } : null,
      );

      // Default new users to always_require; they can change it in settings
      await signIn(data.token, "always_require");

      router.replace("/(root)/onboarding");
    } catch (error) {
      showToast({ type: "error", message: "Network error. Please try again." });
      console.log("Error completing signup:", error);
    } finally {
      setIsLoading(false);
    }
  }

  // ── Resend OTP ───────────────────────────────────────────────────────────
  async function handleResend() {
    if (resendCooldown > 0) return;

    setIsResending(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/send-phone-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formatPhoneNumber(phone) }),
      });

      const data = await res.json();
      showToast({
        type: res.ok ? "success" : "error",
        message: res.ok
          ? "OTP resent successfully"
          : (data.error ?? "Failed to resend"),
      });

      if (res.ok) {
        startCooldown();
      }
    } catch {
      showToast({ type: "error", message: "Network error. Please try again." });
    } finally {
      setIsResending(false);
    }
  }

  return (
    <View className="bg-background-dark h-full">
      {/* Header */}
      <View className="bg-brand h-64 overflow-hidden">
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
          {/* ── Step 1: Phone number ── */}
          {step === 1 && (
            <View className="flex flex-col gap-4">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Sign Up
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular mt-1">
                  Get started with seemless bills payment by creating a uTill
                  account.
                </Text>
              </View>
              <CustomInput
                label="Phone Number"
                value={phone}
                placeholder="Enter your phone number"
                keyboardType="number-pad"
                autoCapitalize="none"
                phoneField
                maxLength={11}
                onChangeText={(text) => setPhone(normalizeNumber(text))}
              />
              <CustomButton
                disabled={phone.length < 10 || isLoading}
                onPress={handleStepOne}
                label={isLoading ? "Sending code..." : "Continue"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />
              <TouchableOpacity
                className="w-28 mx-auto"
                onPress={() => router.push("/(auth)/sign-in")}
                activeOpacity={0.8}
              >
                <Text className="text-foreground-muted-dark underline font-PoppinsMedium text-center mt-6">
                  Login Instead
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 2: OTP verification ── */}
          {step === 2 && (
            <View className="flex flex-col gap-6">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Verify Your Phone Number
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular mt-1">
                  We have sent a 6-digit code to your phone,{" "}
                  <Text className="font-PoppinsSemiBold">
                    {formatPhoneNumber(phone)}
                  </Text>
                  {". "}
                  Check your SMS inbox for the code and enter it below.
                </Text>
              </View>
              <OTPInput onChange={(code) => setPhoneOtp(code)} />
              <CustomButton
                disabled={phoneOtp.length < 6 || isLoading}
                onPress={handleStepTwo}
                label={isLoading ? "Verifying..." : "Verify Phone"}
                containerClassName="w-full bg-[#065f46] rounded"
                textClassName="text-white"
              />
              <TouchableOpacity
                className="flex-row justify-center"
                onPress={handleResend}
                disabled={isResending || resendCooldown > 0}
              >
                <Text
                  className={`font-PoppinsMedium text-foreground-muted-dark ${
                    resendCooldown <= 0 && "underline"
                  }`}
                >
                  {resendCooldown > 0
                    ? `Resend Code in ${resendCooldown}s`
                    : isResending
                      ? "Resending..."
                      : "Resend Code"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 3: Set PIN ── */}
          {step === 3 && (
            <View className="flex flex-col gap-6 h-full">
              <View className="pb-5">
                <Text className="text-white text-2xl font-PoppinsSemiBold">
                  Set Password
                </Text>
                <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular mt-1">
                  Create a 6-digit password to protect your account.
                </Text>
              </View>
              <OTPInput
                onChange={(code) => setPassword(code)}
                secureTextEntry
              />
              <CustomButton
                disabled={password.length < 6 || isLoading}
                onPress={handleStepThree}
                label={isLoading ? "Creating account..." : "Create Account"}
                containerClassName="w-full bg-[#065f46] rounded"
                textClassName="text-white"
              />
              <Text className="text-foreground-muted-dark font-PoppinsRegular text-center absolute bottom-0 leading-6">
                By creating an account, you agree to uTill's{" "}
                <Text
                  onPress={() => openLegalModal("terms")}
                  className="text-brand font-PoppinsMedium"
                >
                  terms & conditions
                </Text>{" "}
                and{" "}
                <Text
                  onPress={() => openLegalModal("privacy")}
                  className="text-brand font-PoppinsMedium"
                >
                  privacy policy
                </Text>
                .
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <TermsPrivacyModal
        visible={legalModalVisible}
        onClose={() => setLegalModalVisible(false)}
        initialTab={legalModalTab}
      />
    </View>
  );
};

export default SignUp;
