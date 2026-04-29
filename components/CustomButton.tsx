import { images } from "@/constants";
import { cn } from "@/lib/utils";
import React from "react";
import { Image, Text, TouchableOpacity } from "react-native";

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
        "bg-white flex flex-row items-center justify-center rounded-full h-14 gap-2 disabled:opacity-60",
        containerClassName,
      )}
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || isLoading}
    >
      {icon && (
        <Image
          source={images[icon as keyof typeof images]}
          resizeMode="contain"
          className="w-6 h-6 mr-2"
        />
      )}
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
