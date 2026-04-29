import { OTPInput } from "@/components/OTPInput";
import { Button } from "@/components/ui/button";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "./CustomButton";

const VerifyEmail = ({
  handleVerify,
  email,
  code,
  setCode,
  loading,
  goBack,
}: {
  handleVerify: () => void;
  email: string;
  code: string;
  setCode: (code: string) => void;
  loading: boolean;
  goBack: () => void;
}) => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <Button
          variant="ghost"
          size="icon"
          className="mx-3 mt-4"
          onPress={goBack}
        >
          <Ionicons
            name="arrow-back"
            size={20}
            color={isDarkMode ? "white" : "black"}
          />
        </Button>
        <View className="py-6 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Verify Email
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            We have sent a 6-digit code to your email address{" "}
            <Text className="font-PoppinsMedium text-foreground dark:text-primary-foreground">
              {email}{" "}
            </Text>
            to confirm it belongs to you. Enter the code below to reset your
            password.
          </Text>

          <View className="mt-10">
            <OTPInput onChange={(code) => setCode(code)} />
            <CustomButton
              onPress={handleVerify}
              label={loading ? "Verifying..." : "Verify Email"}
              disabled={code.length !== 6 || loading}
              containerClassName="mt-6 rounded bg-brand-light dark:bg-brand"
              textClassName="text-white"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default VerifyEmail;
