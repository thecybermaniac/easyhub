import PersonalEdit from "@/components/settings/personal/PersonalEdit";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text } from "react-native";

const SettingsEdit = () => {
  const { id, field } = useLocalSearchParams();

  switch (id) {
    case "personal":
      return (
        <PersonalEdit
          field={field as "username" | "email" | "phone"}
          initialValue=""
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
