import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CompleteSignUp = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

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
            Complete Registration
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Provide the additional information below to create your EasyHub
            account
          </Text>

          <View className="mt-10">
            <View className="flex flex-col gap-4">
              <View className="relative">
                <Ionicons
                  name="person"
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
                  placeholder="Enter your full name"
                  className="pl-16"
                  placeholderPosition="md"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.nativeEvent.text })
                  }
                />
              </View>
              <View className="relative">
                <Ionicons
                  name="mail"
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
                  placeholder="Enter your email"
                  placeholderPosition="md"
                  className="pl-16"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.nativeEvent.text })
                  }
                />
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
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1 z-10"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color={isDarkMode ? "white" : "black"}
                  />
                </Button>
                <Input
                  key={colorScheme}
                  placeholder="Choose new password"
                  className="pl-16 pr-14"
                  placeholderPosition="md"
                  secureTextEntry={!showPassword}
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
            </View>
            <Button
              size="lg"
              className="mt-20"
              disabled={
                !formData.email || !formData.fullName || !formData.password
              }
            >
              <RText className="font-PoppinsSemiBold">Create Account</RText>
            </Button>

            <Text className="font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-4 text-center leading-5">
              By continuing, you accept and agree to to adhere to our{" "}
              <Text
                onPress={() => console.log("Terms of Service pressed")}
                className="text-primary dark:text-primary-foreground underline"
              >
                Terms of Service
              </Text>{" "}
              and{" "}
              <Text
                onPress={() => console.log("Privacy Policy pressed")}
                className="text-primary dark:text-primary-foreground underline"
              >
                Privacy Policy
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CompleteSignUp;
