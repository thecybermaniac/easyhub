import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ProfileScreen = () => {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    router.push("/(auth)/sign-in");
  };
  return (
    <SafeAreaView>
      <ScrollView>
        <Text>Profile</Text>
        <Button onPress={handleLogout}>
          <Text>Logout</Text>
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
