import OnboardingImage1Dark from "@/assets/images/onboarding-image-1-dark.svg";
import OnboardingImage1 from "@/assets/images/onboarding-image-1.svg";
import OnboardingImage2Dark from "@/assets/images/onboarding-image-2-dark.svg";
import OnboardingImage2 from "@/assets/images/onboarding-image-2.svg";
import OnboardingImage3Dark from "@/assets/images/onboarding-image-3-dark.svg";
import OnboardingImage3 from "@/assets/images/onboarding-image-3.svg";
import { Button } from "@/components/ui/button";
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
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <View className="-mt-10 w-full h-[480px] bg-background-brand dark:bg-background-brandDark">
        {/* Logo */}
        <Image
          source={isDarkMode ? images.logoDark : images.logo}
          className="w-28 h-28 mx-auto my-5"
          resizeMode="contain"
        />
        <View className="relative h-full">
          <View className="absolute -top-4 left-16">
            {isDarkMode ? (
              <OnboardingImage1Dark className="w-full h-64" />
            ) : (
              <OnboardingImage1 className="w-full h-64" />
            )}
          </View>
          <View className="absolute -top-8 right-24">
            {isDarkMode ? (
              <OnboardingImage2Dark className="w-full h-64" />
            ) : (
              <OnboardingImage2 className="w-full h-64" />
            )}
          </View>
          <View className="absolute top-24 left-10">
            {isDarkMode ? (
              <OnboardingImage3Dark className="w-full h-64" />
            ) : (
              <OnboardingImage3 className="w-full h-64" />
            )}
          </View>
        </View>
      </View>
      <View className="pt-14 px-5">
        <Text className="text-4xl font-IBMPlexSansSemiBold text-center dark:text-primary-foreground">
          Easily Topup & Pay Bills
        </Text>
        <Text className="text-base font-PoppinsRegular text-foregroundMuted text-center mt-2 dark:text-primary-foreground/50">
          Buy cheap data and airtime, convert airtime to cash, and pay bills in
          seconds. Zero additonal fees.
        </Text>
        <View className="mt-16">
          <Button size="lg" onPress={() => router.replace("/(auth)/sign-in")}>
            <Text className="font-PoppinsSemiBold">Login</Text>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="mt-2"
            onPress={() => router.replace("/(auth)/sign-up")}
          >
            <Text className="font-PoppinsSemiBold">Sign Up</Text>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Onboarding;
