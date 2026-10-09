import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const TodoCard = ({
  icon,
  title,
  description,
  buttonLabel = "GO",
  onPress,
}: {
  icon: string;
  title: string;
  description: string;
  buttonLabel?: string;
  onPress: () => void;
}) => {
  return (
    <View className="bg-background-dark-100 p-2 rounded flex flex-row justify-between items-center">
      <View className="flex flex-row gap-2 items-center">
        <Ionicons
          name={icon as any}
          size={20}
          color="white"
          className="bg-foreground-muted-dark/10 p-2 rounded-full"
        />
        <View>
          <Text className="text-foreground-dark font-PoppinsMedium">
            {title}
          </Text>
          <Text
            className="text-foreground-muted-dark font-PoppinsRegular text-xs -mt-0.5 max-w-52"
            numberOfLines={1}
          >
            {description}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        className="bg-brand px-4 py-2 rounded-full"
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text
          className="text-foreground-dark font-PoppinsSemiBold tracking-wider text-xs uppercase"
          numberOfLines={1}
        >
          {buttonLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default TodoCard;
