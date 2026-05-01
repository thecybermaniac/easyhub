import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import VerifyEmail from "@/components/VerifyEmailScreen";
import { images } from "@/constants";
import { ToastContext } from "@/constants/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { googleOAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { useSignUp, useSSO } from "@clerk/expo";
import { router } from "expo-router";
import { LockIcon, MailIcon, UserIcon } from "lucide-react-native";
import React, { useCallback, useContext, useState } from "react";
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

const SignUp = () => {
  const { setUser } = useUserStore();
  const { signUp } = useSignUp();
  const { startSSOFlow } = useSSO();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const { showToast } = useContext(ToastContext);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [verification, setVerification] = useState(false);

  function containsPersonalInfo(password: string, name: string, email: string) {
    const lower = password.toLowerCase();
    const nameParts = name
      .toLowerCase()
      .split(/\s+/)
      .filter((p) => p.length > 2);
    const emailUser = email.toLowerCase().split("@")[0];

    return (
      nameParts.some((part) => lower.includes(part)) ||
      lower.includes(emailUser)
    );
  }

  function getPasswordStrength(password: string, name: string, email: string) {
    if (!password) return 0;

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const isLongEnough = password.length >= 8;
    const hasPersonalInfo = containsPersonalInfo(password, name, email);

    // Hard fails — always Very Weak
    if (!isLongEnough || !hasLower || !hasUpper || hasPersonalInfo) return 0;

    // Has upper + lower only
    if (!hasNumbers && !hasSpecial) return 1; // Weak

    // Has upper + lower + numbers OR special (not both)
    if ((hasNumbers && !hasSpecial) || (!hasNumbers && hasSpecial)) return 2; // Good

    // Has everything
    if (hasNumbers && hasSpecial) return 3; // Strong

    return 0;
  }

  const strengthConfig = [
    {
      label: "Very Weak",
      width: 25,
      color: "bg-red-500 dark:bg-red-700",
      labelColor: "text-red-500 dark:text-red-700",
    },
    {
      label: "Weak",
      width: 50,
      color: "bg-orange-500 dark:bg-orange-700",
      labelColor: "text-orange-500 dark:text-orange-700",
    },
    {
      label: "Good",
      width: 75,
      color: "bg-yellow-500 dark:bg-yellow-700",
      labelColor: "text-yellow-500 dark:text-yellow-700",
    },
    {
      label: "Strong",
      width: 100,
      color: "bg-brand-light dark:bg-brand",
      labelColor: "text-brand-light dark:text-brand",
    },
  ];

  const strength = getPasswordStrength(
    formData.password,
    formData.name,
    formData.email,
  );
  const strengthData = strengthConfig[strength];

  async function handleSubmit() {
    Keyboard.dismiss();
    const { name, email, password } = formData;

    if (!name || !email || !password) {
      showToast({
        type: "error",
        title: "Invalid input",
        description: "Please fill in all fields.",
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
        title: "Sign-up failed",
        description: error.message,
        duration: 6000,
      });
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
            showToast({
              type: "error",
              title: "Sign-in failed",
              description: "Please complete the verification process.",
            });
            return;
          }

          try {
            const userSettings = {
              showBalance: true,
              darkMode: isDarkMode,
            };
            await db.createRow({
              databaseId: appwriteConfig.dbId,
              tableId: "users",
              rowId: signUp.createdUserId || "",
              data: {
                name: formData.name,
                email: formData.email,
                settings: JSON.stringify(userSettings),
              },
            });

            const normalizedUserData = {
              $id: signUp?.createdUserId || "",
              name: formData.name,
              email: formData.email,
              balance: "0.00",
              settings: userSettings,
            };

            setUser(normalizedUserData);
          } catch (error: any) {
            showToast({
              type: "error",
              title: "Error creating user data",
              description: error.message,
            });
          }

          router.replace("/(root)/(tabs)");
        },
      });
    } else {
      showToast({
        type: "error",
        title: "Verification failed",
        description: "Invalid verification code. Please try again.",
        duration: 6000,
      });
      setVerifying(false);
    }
  }

  const handleGoogleSignIn = useCallback(async () => {
    try {
      const result = await googleOAuth(startSSOFlow, isDarkMode, setUser);

      if (result.code === "session_exists" || result.code === "success") {
        router.push("/(root)/(tabs)");
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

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
    <SafeAreaView className="bg-background dark:bg-background-brandDark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="py-6 px-5 w-full">
          <View className="flex flex-row items-center justify-between">
            <View>
              <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
                Sign Up
              </Text>
              <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
                Get started with EasyHub
              </Text>
            </View>
            <Image source={images.logoMiniDarkGreen} className="w-10 h-10" />
          </View>

          <View className="mt-6">
            <View className="flex flex-col gap-3">
              <CustomInput
                label="Full Name"
                value={formData.name}
                placeholder="John Doe"
                icon={UserIcon}
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
              />
              <CustomInput
                label="Email"
                value={formData.email}
                placeholder="john.doe@example.com"
                icon={MailIcon}
                keyboardType="email-address"
                onChangeText={(text) =>
                  setFormData({ ...formData, email: text })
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
              {formData.password.length > 0 ? (
                <View className="">
                  <Progress
                    indicatorClassName={cn(strengthData.color)}
                    value={strengthData?.width}
                  />
                  <Text
                    className={cn(
                      "mt-1 font-PoppinsMedium text-sm",
                      strengthData.labelColor,
                    )}
                  >
                    {strengthData?.label}
                  </Text>
                </View>
              ) : (
                <View className="">
                  <Text className="text-xs font-PoppinsRegular text-foreground dark:text-primary-foreground">
                    At least 8 characters with uppercase, lowercase, a number,
                    and a special character. Cannot contain your name or email.
                  </Text>
                </View>
              )}
              <CustomButton
                disabled={
                  !formData.name ||
                  !formData.email ||
                  !formData.password ||
                  isLoading ||
                  strength < 2
                }
                onPress={handleSubmit}
                label={isLoading ? "Creating Account..." : "Create Account"}
                containerClassName="mt-2 bg-[#065f46] rounded"
                textClassName="text-white"
              />
            </View>
            {/* Oauth separator */}
            <View className="flex flex-row mt-6 items-center gap-2 justify-center">
              <Separator className="w-32" />
              <Text className="dark:text-white text-primary font-PoppinsMedium">
                OR
              </Text>
              <Separator className="w-32" />
            </View>

            <CustomButton
              label="Continue with Google"
              icon="google"
              onPress={handleGoogleSignIn}
              containerClassName="mt-6 rounded bg-white dark:bg-background-dark"
              textClassName="dark:text-primary-foreground text-primary"
            />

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
                className="text-primary dark:text-primary-foreground font-PoppinsMedium underline mt-16 text-center text-base"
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
