import PersonalSettings from "@/components/settings/personal/Personal";
import AccountSecurity from "@/components/settings/security/AccountSecurity";
import ServicePreference from "@/components/settings/services/ServicePreference";
import { useUserStore } from "@/store/user-store";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text } from "react-native";

const Settings = () => {
  const { id } = useLocalSearchParams();
  const { user: storeUser } = useUserStore();

  switch (id) {
    case "personal":
      return <PersonalSettings />;
    case "services":
      return (
        <ServicePreference
          savedPreferences={{
            airtime: storeUser?.pref_airtime,
            data: storeUser?.pref_data,
            tv: storeUser?.pref_tv,
            electricity: storeUser?.pref_electricity,
          }}
        />
      );
    case "security":
      return <AccountSecurity />;
    default:
      return <Text>Unknown Setting</Text>;
  }
};

export default Settings;
