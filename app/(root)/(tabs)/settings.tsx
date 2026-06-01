import CustomButton from "@/components/CustomButton";
import { settingsCategories } from "@/constants/data";
import { useUserStore } from "@/store/user-store";
import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { ChevronRight, UserCircle } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ProfileScreen = () => {
  const { user } = useUserStore();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    router.push("/(auth)/sign-in");
  };
  return (
    <SafeAreaView className="bg-background-brandDark flex-1">
      <ScrollView className="p-5">
        <View className="bg-background-dark p-4 rounded mb-4 flex-row items-center gap-2">
          <UserCircle size={40} color="#6b7280" />
          <View>
            <Text className="text-primary-foreground font-PoppinsMedium text-base">
              {user?.name}
            </Text>
            <Text className="text-primary-foregroundMuted font-PoppinsRegular">
              Active since July, 2024
            </Text>
          </View>
        </View>
        <View className="flex-col bg-background-dark rounded px-2">
          {settingsCategories.map((set, index) => {
            const Icon = set.icon;
            return (
              <View key={index} className="w-full">
                <TouchableOpacity
                  className="flex-row justify-between items-center py-4"
                  activeOpacity={0.8}
                  onPress={() => router.push(`/settings?id=${set.id}`)}
                >
                  <View className="flex-row items-center gap-4 pl-2">
                    <Icon color="#065f46" size={20} />
                    <View>
                      <Text className="text-primary-foreground font-PoppinsMedium capitalize">
                        {set.title}
                      </Text>
                      <Text className="text-primary-foregroundMuted text-xs font-PoppinsRegular">
                        {set.description}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity>
                    <ChevronRight color="#6b7280" size={15} />
                  </TouchableOpacity>
                </TouchableOpacity>
                {index < settingsCategories.length - 1 && (
                  <View className="w-full h-px bg-primary-foregroundMuted/10" />
                )}
              </View>
            );
          })}
        </View>
        <CustomButton
          label="Logout"
          onPress={handleLogout}
          containerClassName="mt-10"
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
