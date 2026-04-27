import OnboardingImage1 from "@/assets/images/onboarding-image-1.svg";
import OnboardingImage2 from "@/assets/images/onboarding-image-2.svg";
import OnboardingImage3 from "@/assets/images/onboarding-image-3.svg";
import CustomButton from "@/components/CustomButton";
import { Text } from "@/components/ui/text";
import { images } from "@/constants";
import { router } from "expo-router";
import React from "react";
import { Image, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Onboarding = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  return (
    <SafeAreaView className="bg-green-800 flex-1">
      {/* Logo */}
      <Image
        source={images.logoDark}
        className="w-28 h-28 mx-auto -mt-4"
        resizeMode="contain"
      />
      <View className="relative h-80 mt-10">
        <View className="absolute -top-4 left-16">
          <OnboardingImage1 className="w-full h-64" />
        </View>
        <View className="absolute -top-8 right-24">
          <OnboardingImage2 className="w-full h-64" />
        </View>
        <View className="absolute top-24 left-10">
          <OnboardingImage3 className="w-full h-64" />
        </View>
      </View>
      <View className="relative px-6 mt-4">
        <Text className="text-3xl font-IBMPlexSansSemiBold text-center dark:text-primary-foreground">
          All Your Bills, One Simple App
        </Text>
        <Text className="text-base font-PoppinsRegular text-foregroundMuted text-center mt-2 dark:text-primary-foreground/50">
          Buy affordable data and airtime, convert airtime to cash, and pay for
          essential services in seconds. Fast, reliable, and completely
          transparent — no hidden charges.
        </Text>
        <View className="mt-10 flex flex-col gap-2">
          <CustomButton
            label="Sign Up"
            onPress={() => router.push("/(auth)/sign-up")}
          />
          <CustomButton
            label="Log In"
            onPress={() => router.push("/(auth)/sign-in")}
            containerClassName="bg-transparent border border-white"
            textClassName="text-white"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Onboarding;
