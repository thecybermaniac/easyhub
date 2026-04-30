import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const TodoCard = ({
  icon,
  title,
  description,
  isDarkMode,
  onPress,
}: {
  icon: string;
  title: string;
  description: string;
  isDarkMode: boolean;
  onPress: () => void;
}) => {
  return (
    <View className="bg-white dark:bg-background-dark p-2 rounded flex flex-row justify-between items-center">
      <View className="flex flex-row gap-2 items-center">
        <Ionicons
          name={icon as any}
          size={20}
          color={isDarkMode ? "#f8f8f880" : "#595F67"}
          className="bg-foregroundMuted/10 dark:bg-primary-foregroundMuted/5 p-2 rounded-full"
        />
        <View>
          <Text className="text-primary dark:text-primary-foreground font-PoppinsMedium">
            {title}
          </Text>
          <Text className="text-foregroundMuted dark:text-primary-foregroundMuted font-PoppinsRegular text-xs -mt-1">
            {description}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        className="bg-brand px-4 py-1 rounded-full"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text className="text-primary-foreground font-PoppinsMedium mt-1">
          GO
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default TodoCard;
