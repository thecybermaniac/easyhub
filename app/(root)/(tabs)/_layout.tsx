import { Tabs } from "expo-router";
import React, { ComponentType } from "react";

import { HapticTab } from "@/components/haptic-tab";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { cn } from "@/lib/utils";
import { HomeIcon, LayoutGrid, Trophy, User2 } from "lucide-react-native";
import { View } from "react-native";

const TabIcon = ({
  focused,
  icon: Icon,
  isDarkMode,
}: {
  focused: boolean;
  icon: ComponentType<{ color: string }>;
  isDarkMode: boolean;
}) => {
  return (
    <View className="flex flex-col items-center gap-1">
      <Icon
        color={
          focused
            ? isDarkMode
              ? "#FFFFFF"
              : "#000000"
            : isDarkMode
              ? "#595F67"
              : "#C7C7CC"
        }
      />
      {focused && (
        <View
          className={cn(
            "w-1 h-1 rounded-full",
            isDarkMode ? "bg-primary-foreground" : "bg-primary",
          )}
        />
      )}
    </View>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const darkMode = colorScheme === "dark";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: darkMode ? "#0D0F10" : "#F8F8F8",
          paddingTop: 10,
          height: 90,
          borderTopColor: "transparent",
        },
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={HomeIcon} isDarkMode={darkMode} />
          ),
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: "Services",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              icon={LayoutGrid}
              isDarkMode={darkMode}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="rewards"
        options={{
          title: "Rewards",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={Trophy} isDarkMode={darkMode} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={User2} isDarkMode={darkMode} />
          ),
        }}
      />
    </Tabs>
  );
}
