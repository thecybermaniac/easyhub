import PersonalSettings from "@/components/settings/personal/Personal";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text } from "react-native";

const Settings = () => {
  const { id } = useLocalSearchParams();

  switch (id) {
    case "personal":
      return <PersonalSettings />;
    case "notifications":
      return <Text>Notification Settings</Text>;
    case "privacy":
      return <Text>Privacy Settings</Text>;
    default:
      return <Text>Unknown Setting</Text>;
  }
};

export default Settings;
