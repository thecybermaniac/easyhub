import PersonalEdit from "@/components/settings/personal/PersonalEdit";
import { useUserStore } from "@/store/user-store";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text } from "react-native";

const SettingsEdit = () => {
  const { id, field } = useLocalSearchParams();
  const { user } = useUserStore();

  switch (id) {
    case "personal":
      return (
        <PersonalEdit
          field={field as "username" | "email" | "phone"}
          initialValue={
            field === "username"
              ? user?.name
              : field === "email"
                ? user?.email
                : user?.phone
          }
          onSave={(value) => {}}
          onVerify={(code) => {}}
          onResend={() => {}}
        />
      );
    case "notifications":
      return <Text>Notification Settings</Text>;
    case "privacy":
      return <Text>Privacy Settings</Text>;
    default:
      return <Text>Unknown Setting</Text>;
  }
};

export default SettingsEdit;
