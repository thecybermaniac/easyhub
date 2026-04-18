import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import VerifyEmail from "@/components/VerifyEmailScreen";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { cn } from "@/lib/utils";
import useSignUpStore from "@/store/sign-up";
import { useAuth, useSignUp } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SignUp = () => {
  const { signUp } = useSignUp();
  const { isSignedIn } = useAuth();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [showPassword, setShowPassword] = useState(false);
  const { setUserData } = useSignUpStore();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    refCode: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [verification, setVerification] = useState(false);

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

  async function handleSubmit() {
    Keyboard.dismiss();
    const { name, email, password } = formData;

    if (!name || !email || !password)
      throw new Error("All fields are required");

    setIsLoading(true);

    const { error } = await signUp.password({
      emailAddress: email,
      password,
    });

    if (error) {
      Alert.alert("Error", error.message);
      setIsLoading(false);
      return;
    }

    await signUp.verifications.sendEmailCode();

    setIsLoading(false);
    setVerification(true);
  }

  async function handleVerify() {
    setVerifying(true);
    await signUp.verifications.verifyEmailCode({ code });

    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: async ({ session }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          try {
            await db.createRow({
              databaseId: appwriteConfig.dbId,
              tableId: "users",
              rowId: signUp.createdUserId || "",
              data: {
                name: formData.name,
                email: formData.email,
                invitedCode: formData.refCode ?? null,
              },
            });
          } catch (error: any) {
            throw new Error(error);
          }

          router.replace("/(root)/(tabs)");
        },
      });
    } else {
      console.error("Sign-up attempt not complete:", signUp);
      setVerifying(false);
    }
  }

  if (verification) {
    return (
      <VerifyEmail
        handleVerify={handleVerify}
        email={formData.email}
        code={code}
        setCode={setCode}
        loading={verifying}
        goBack={() => setVerification(false)}
      />
    );
  }

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="always">
        <View className="py-10 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Register
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Get an EasyHub account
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
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.nativeEvent.text })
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
                  name="megaphone"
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
                  placeholder="Referral code (Optional)"
                  placeholderPosition="md"
                  className="pl-16"
                  value={formData.refCode}
                  onChange={(e) =>
                    setFormData({ ...formData, refCode: e.nativeEvent.text })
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
                !formData.email ||
                !formData.name ||
                !formData.password ||
                isLoading
              }
              onPress={handleSubmit}
            >
              <RText className="font-PoppinsSemiBold">
                {isLoading ? "Creating..." : "Create Account"}
              </RText>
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
            <TouchableOpacity activeOpacity={0.7} className="mx-auto">
              <Text
                onPress={() => router.push("/(auth)/sign-in")}
                className="text-primary dark:text-primary-foreground font-PoppinsMedium underline mt-20 text-center text-base"
              >
                Login Instead
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignUp;
