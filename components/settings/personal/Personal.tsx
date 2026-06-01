import { Divider } from "@/app/(root)/services/summary";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ArrowLeft, Edit } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PersonalSettings = () => {
  const { user } = useUserStore();
  const [showEditSheet, setShowEditSheet] = React.useState(false);

  const settingsInfo = [
    {
      id: "username",
      label: "Full Name",
      value: user?.name || "Not set",
      editable: true,
    },
    {
      id: "email",
      label: "Email",
      value: user?.email || "Not set",
      editable: true,
    },
    {
      id: "phone",
      label: "Phone",
      value: user?.phone || "Not set",
      editable: true,
    },
    {
      label: "Invitation Code",
      value: user?.refCode || "Not set",
    },
    {
      label: "Account Created",
      value: new Date().toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
    },
  ];

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color="white" size={20} />
            <Text className="font-PoppinsMedium dark:text-primary-foreground text-base capitalize">
              Personal Settings
            </Text>
          </TouchableOpacity>
        </View>
        {/* Content */}
        <View className="p-5 gap-6">
          <View className="rounded bg-background-dark px-4 py-1">
            {settingsInfo.map(({ id, label, value, editable }, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                onPress={() =>
                  editable &&
                  router.push(`/settings/edit?field=${id}&id=personal`)
                }
              >
                <View className="flex-row justify-between items-center py-[15px]">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                      {label}
                    </Text>
                    {editable && <Edit size={14} color="#6b7280" />}
                  </View>

                  <Text
                    className={cn(
                      "font-PoppinsMedium text-[13px] text-foreground dark:text-primary-foreground",
                      id !== "email" && "capitalize",
                    )}
                  >
                    {value}
                  </Text>
                </View>
                {index < settingsInfo.length - 1 && <Divider />}
              </TouchableOpacity>
            ))}
          </View>
          <View className="flex-row items-start gap-2 bg-brand/20 border-l-4 border-brand p-3 rounded">
            <Ionicons name="information-circle" size={16} color="#6b7280" />
            <Text className="text-primary-foregroundMuted font-PoppinsMedium text-xs">
              You can only change your account's name, email or phone number
              once every 30 days. Other details like your invitation code and
              account creation date are not editable.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PersonalSettings;
