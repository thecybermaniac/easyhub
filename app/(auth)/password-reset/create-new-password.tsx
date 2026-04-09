import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CreateNewPassword = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [passwordMatch, setPasswordMatch] = useState(true);

  function checkPasswordMatch(passwordCheck: string) {
    setPasswordMatch(false);
    if (passwordCheck) {
      if (passwordCheck === formData.password) setPasswordMatch(true);
    } else {
      setPasswordMatch(true);
    }
  }

  function getPasswordStrength(password: string) {
    if (!password) return 0;

    const hasLetters = /[A-Za-z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    if (password.length < 8) return 0; // Very Weak

    if (
      (hasLetters && !hasNumbers && !hasSpecial) ||
      (!hasLetters && hasNumbers && !hasSpecial)
    ) {
      return 1; // Weak
    }

    if (hasLetters && hasNumbers && !hasSpecial) {
      return 2; // Good
    }

    if (hasLetters && hasNumbers && hasSpecial) {
      return 3; // Strong
    }

    return 0; // fallback
  }

  const strengthConfig = [
    {
      label: "Very Weak",
      width: 25,
      color: "bg-red-500",
      labelColor: "text-red-500",
    },
    {
      label: "Weak",
      width: 50,
      color: "bg-orange-500",
      labelColor: "text-orange-500",
    },
    {
      label: "Good",
      width: 75,
      color: "bg-yellow-500",
      labelColor: "text-yellow-500",
    },
    {
      label: "Strong",
      width: 100,
      color: "bg-green-500",
      labelColor: "text-green-500",
    },
  ];

  const strength = getPasswordStrength(formData.password);
  const strengthData = strengthConfig[strength];

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="py-10 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            New Password
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Create a new password for your account.
          </Text>

          <View className="mt-10">
            <View className="flex flex-col gap-14">
              <View className="relative">
                <Ionicons
                  name="lock-closed"
                  size={20}
                  className="absolute z-10 top-3 left-3"
                  color={isDarkMode ? "white" : "black"}
                />
                <Separator
                  orientation="vertical"
                  className="absolute z-10 top-3 left-12 h-6"
                />
                <Input
                  key={colorScheme}
                  placeholder="New Password"
                  className="pl-16 pr-14"
                  placeholderPosition="md"
                  secureTextEntry
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.nativeEvent.text })
                  }
                />
                {formData.password.length > 0 ? (
                  <View className="absolute -bottom-8 right-0 left-0">
                    <Progress
                      indicatorClassName={cn(strengthData.color)}
                      value={strengthData?.width}
                    />
                    <Text
                      className={cn(
                        "mt-1 font-PoppinsRegular text-sm",
                        strengthData.labelColor,
                      )}
                    >
                      {strengthData?.label}
                    </Text>
                  </View>
                ) : (
                  <View className="absolute -bottom-8 right-0 left-0">
                    <Text className="text-xs font-PoppinsRegular text-foreground dark:text-primary-foreground">
                      Recommended: Atleast 8 characters long, to contain a
                      letter and number and a special character
                    </Text>
                  </View>
                )}
              </View>
              <View className="relative">
                <Ionicons
                  name="lock-closed"
                  size={20}
                  className="absolute z-10 top-3 left-3"
                  color={isDarkMode ? "white" : "black"}
                />
                <Separator
                  orientation="vertical"
                  className="absolute z-10 top-3 left-12 h-6"
                />
                <Input
                  key={colorScheme}
                  placeholder="Confirm Password"
                  className="pl-16 pr-14"
                  placeholderPosition="md"
                  value={formData.confirmPassword}
                  secureTextEntry
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      confirmPassword: e.nativeEvent.text,
                    });
                    checkPasswordMatch(e.nativeEvent.text);
                  }}
                />
                {!passwordMatch && (
                  <View className="absolute -bottom-5 right-0 left-0">
                    <Text className="font-PoppinsRegular text-sm text-red-500">
                      Password Mismatch
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <Button
              size="lg"
              className="mt-14"
              disabled={!formData.password || !passwordMatch}
              onPress={() =>
                router.replace("/(auth)/password-reset/reset-success")
              }
            >
              <RText className="font-PoppinsSemiBold">
                Create New Password
              </RText>
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CreateNewPassword;
