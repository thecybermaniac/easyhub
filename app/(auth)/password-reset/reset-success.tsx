import { Button } from "@/components/ui/button";
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { images } from "@/constants";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, ScrollView, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ResetSuccess = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <Image
          source={isDarkMode ? images.logoDark : images.logo}
          className="w-28 h-28 mx-auto my-5"
          resizeMode="contain"
        />
        <View className="px-5">
          <Card>
            <CardHeader className="flex flex-col items-center">
              <Ionicons
                name="lock-open"
                size={30}
                color={isDarkMode ? "white" : "black"}
              />
              <CardTitle className="mt-2 font-IBMPlexSansSemiBold text-2xl text-foreground dark:text-primary-foreground">
                Password Reset
              </CardTitle>
              <CardDescription className="leading-4 text-foregroundMuted dark:text-primary-foreground/50 text-center font-PoppinsRegular">
                Your account password has been successfully reset. You can now
                login to your EasyHub account using your new password.
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button
                size="lg"
                className="w-full mt-10"
                onPress={() => router.replace("/(auth)/sign-in")}
              >
                <Text className="font-PoppinsSemiBold">Go to Login</Text>
              </Button>
            </CardFooter>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ResetSuccess;
