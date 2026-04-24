import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import { useSignIn } from "@clerk/expo";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SignIn = () => {
  const { signIn } = useSignIn();
  const [user, setUser] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const handleSignIn = async () => {
    Keyboard.dismiss();
    setIsLoading(true);

    const { error } = await signIn.password({
      emailAddress: user.email,
      password: user.password,
    });

    if (error) {
      console.error(JSON.stringify(error, null, 2));
      setIsLoading(false);
      return;
    }

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          setIsLoading(false);
          router.replace("/(root)/(tabs)");
        },
      });
    }
  };
  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="py-10 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Welcome Back
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Login to your EasyHub account to continue
          </Text>
          <View className="mt-10">
            <View className="flex flex-col gap-10">
              <View className="relative">
                <MaterialIcons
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
                  placeholder="Enter your email."
                  className="pl-16"
                  placeholderPosition="md"
                  value={user?.email}
                  onChange={(e) => {
                    setUser({
                      ...user,
                      email: e.nativeEvent.text,
                    });
                  }}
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
                  placeholder="Enter your password"
                  className="pl-16 pr-14"
                  placeholderPosition="md"
                  secureTextEntry={!showPassword}
                  value={user.password}
                  onChange={(e) =>
                    setUser({ ...user, password: e.nativeEvent.text })
                  }
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  className="absolute -top-6 right-1"
                  onPress={() =>
                    router.push("/(auth)/password-reset/forgot-password")
                  }
                >
                  <Text className="text-foregroundMuted dark:text-primary-foreground/50 underline font-PoppinsMedium text-sm">
                    Forgotten Password?
                  </Text>
                </TouchableOpacity>
              </View>
              <Button
                size="lg"
                className="mt-8"
                disabled={!user.email || !user.password || isLoading}
                onPress={handleSignIn}
              >
                <RText className="font-PoppinsSemiBold">
                  {isLoading ? "Signing In..." : "Sign In"}
                </RText>
              </Button>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              className="mx-auto"
              onPress={() => router.push("/(auth)/sign-up")}
            >
              <Text className="text-primary dark:text-primary-foreground font-PoppinsMedium underline mt-20 text-center text-base">
                Register Instead
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignIn;
