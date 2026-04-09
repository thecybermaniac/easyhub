import { OTPInput } from "@/components/OTPInput";
import { Button } from "@/components/ui/button";
import { Text as RText } from "@/components/ui/text";
import { formatPhoneNumber } from "@/lib/utils";
import useSignUpStore from "@/store/sign-up";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const VerifyPhoneNumber = () => {
  const colorScheme = useColorScheme();
  const { userData } = useSignUpStore();
  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const isDarkMode = colorScheme === "dark";

  // Countdown effect
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  function handleVerify() {
    setCode("");
    setCountdown(0);

    router.replace("/(auth)/sign-up/complete-sign-up");
  }

  const handleResend = () => {
    if (countdown > 0) return; // prevent multiple clicks
    console.log("Resend OTP triggered");

    // Start 1-minute countdown
    setCountdown(60);

    // TODO: Call your OTP resend API here
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <Button
          variant="ghost"
          size="icon"
          className="mx-3 mt-4"
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={20}
            color={isDarkMode ? "white" : "black"}
          />
        </Button>
        <View className="py-6 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Verify Phone Number
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Enter the 6-digit code sent to{" "}
            <Text className="font-PoppinsMedium text-foreground dark:text-primary-foreground">
              {formatPhoneNumber(userData?.phoneNumber!)}
            </Text>{" "}
            to confirm it belongs to you.
          </Text>

          <View className="mt-10">
            <OTPInput onChange={(code) => setCode(code)} />
            <Button
              size="lg"
              className="mt-6"
              onPress={handleVerify}
              disabled={code.length < 6}
            >
              <RText className="font-PoppinsSemiBold">Verify</RText>
            </Button>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleResend}
              disabled={countdown > 0}
              className="mx-auto mt-10"
            >
              <Text
                className={`font-PoppinsMedium mt-0.5 text-base underline ${
                  countdown > 0
                    ? "text-foregroundMuted dark:text-primary-foreground/50"
                    : "text-foreground dark:text-primary-foreground"
                }`}
              >
                {countdown > 0
                  ? `Resend in ${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, "0")}`
                  : "Resend Code"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default VerifyPhoneNumber;
