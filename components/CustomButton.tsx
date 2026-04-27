import { cn } from "@/lib/utils";
import React from "react";
import { Text, TouchableOpacity } from "react-native";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  containerClassName?: string;
  textClassName?: string;
}

const CustomButton = ({
  label,
  onPress,
  containerClassName,
  textClassName,
}: ButtonProps) => {
  return (
    <TouchableOpacity
      className={cn(
        "bg-white flex flex-row items-center justify-center rounded-full h-14",
        containerClassName,
      )}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <Text
        className={cn(
          "text-black font-PoppinsSemiBold text-base",
          textClassName,
        )}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default CustomButton;
