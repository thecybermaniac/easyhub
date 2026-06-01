import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { Separator } from "@/components/ui/separator";
import { images } from "@/constants";
import { ToastContext } from "@/constants/toast/ToastContext";
import { googleOAuth, markSessionActive, stampLastActive } from "@/lib/auth";
import { useUserStore } from "@/store/user-store";
import { useSignIn, useSSO } from "@clerk/expo";
import { router } from "expo-router";
import { LockIcon, MailIcon } from "lucide-react-native";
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
  const { signIn } = useSignIn();
  const { startSSOFlow } = useSSO();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const { showToast } = useContext(ToastContext);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    Keyboard.dismiss();
    setIsLoading(true);

    const { error } = await signIn.password({
      emailAddress: formData.email,
      password: formData.password,
    });

    if (error) {
      showToast({
        type: "error",
        message: "Sign-in failed",
      });
      setIsLoading(false);
      return;
    }

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: async ({ session }) => {
          if (session?.currentTask) {
            showToast({
              type: "error",
              message: "Sign-in failed",
            });
            return;
          }

          markSessionActive();
          await stampLastActive();

          setIsLoading(false);
          router.replace("/(root)/(tabs)");
        },
      });
    }
  };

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

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="py-6 px-5 w-full">
          <View className="flex flex-row items-center justify-between">
            <View>
              <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
                Welcome Back
              </Text>
              <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
                Login to your account to continue
              </Text>
            </View>
            <Image source={images.logoMiniDarkGreen} className="w-10 h-10" />
          </View>

          <View className="mt-6">
            <View className="flex flex-col gap-3">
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
                onPress={handleSignIn}
                label={isLoading ? "Signing In..." : "Sign In"}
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

            <TouchableOpacity
              activeOpacity={0.7}
              className="mx-auto"
              onPress={() => router.push("/(auth)/sign-up")}
            >
              <Text className="text-primary dark:text-primary-foreground font-PoppinsMedium underline mt-16 text-center text-base">
                Register Instead
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignUp;
