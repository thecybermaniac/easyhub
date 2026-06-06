import { cn } from "@/lib/utils";
import React from "react";
import { Text, TouchableOpacity } from "react-native";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  containerClassName?: string;
  textClassName?: string;
  icon?: string;
  disabled?: boolean;
  isLoading?: boolean;
}

const CustomButton = ({
  label,
  onPress,
  containerClassName,
  textClassName,
  icon,
  disabled = false,
  isLoading = false,
}: ButtonProps) => {
  return (
    <TouchableOpacity
      className={cn(
        "bg-brand flex flex-row items-center justify-center rounded h-14 gap-2 disabled:opacity-60",
        containerClassName,
      )}
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || isLoading}
    >
      <Text
        className={cn("text-white font-PoppinsMedium text-sm", textClassName)}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default CustomButton;
