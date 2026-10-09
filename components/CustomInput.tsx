import { images } from "@/constants";
import { cn, getCarrierLogo } from "@/lib/utils";
import { CarrierInfo } from "@/types/type";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  Image,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { Separator } from "./ui/separator";

interface InputProps extends Omit<TextInputProps, "value" | "onChangeText"> {
  label?: string;
  value: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  amountField?: boolean;
  phoneField?: boolean;
  optional?: boolean;
  carrierInfo?: CarrierInfo | null;
  onChangeText: (text: string) => void;
}

const CustomInput = ({
  label,
  value,
  icon: Icon,
  placeholder,
  keyboardType = "default",
  secureTextEntry = false,
  maxLength,
  amountField,
  phoneField,
  carrierInfo,
  onChangeText,
  onFocus,
  onBlur,
  optional,
  ...rest
}: InputProps) => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [focus, setFocus] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const carrierLogo = getCarrierLogo(carrierInfo?.carrier ?? "");

  return (
    <View>
      <View className="flex-row items-center justify-between">
        {/* Label */}
        {label && (
          <Text className="font-PoppinsMedium text-sm text-foreground-dark mb-1.5">
            {label}
          </Text>
        )}

        {/* Optional Indicator */}
        {optional && (
          <Text className="font-PoppinsSemiBold text-xs text-foreground-muted-dark mb-1">
            Optional
          </Text>
        )}
      </View>

      {/* Icon side */}
      <View
        className={cn(
          "border flex flex-row justify-between items-center gap-1 px-3 py-1 rounded",
          focus ? "border-brand" : "border-border",
        )}
      >
        {Icon && !amountField && !carrierInfo && !phoneField && (
          <>
            <Icon size={22} color={focus ? "#065f46" : "#4b5563"} />
            <Separator orientation="vertical" className="h-6 mx-2" />
          </>
        )}

        {amountField && (
          <>
            <Text
              className={cn(
                "text-3xl font-RobotoBold",
                focus ? "text-brand" : "text-foreground-muted-dark",
              )}
            >
              ₦
            </Text>
            <Separator orientation="vertical" className="h-6 mx-2.5 w-px" />
          </>
        )}

        {carrierInfo && (
          <>
            <View className="w-7 h-7">
              <Image
                source={carrierLogo}
                resizeMethod="resize"
                resizeMode="cover"
                className="w-full h-full rounded-full"
              />
            </View>
            <Separator orientation="vertical" className="h-6 mx-1 w-px" />
          </>
        )}

        {phoneField && (
          <>
            <View className="w-8 h-8">
              <Image
                source={images.flag}
                resizeMode="contain"
                className="w-full h-full"
              />
            </View>
            <Text className="ml-1 text-foreground-dark font-PoppinsRegular mt-1">
              +234
            </Text>
            <Separator orientation="vertical" className="h-6 mx-1 w-px" />
          </>
        )}

        <View className="flex-1 relative">
          {!value && placeholder && (
            <Text className="text-foreground-muted-dark text-sm font-PoppinsRegular absolute top-3 left-1">
              {placeholder}
            </Text>
          )}
          <TextInput
            value={value}
            onChangeText={onChangeText}
            className="h-10 rounded text-sm font-PoppinsMedium pt-3 text-foreground-dark"
            onFocus={(e) => {
              setFocus(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocus(false);
              onBlur?.(e);
            }}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry && !showPassword}
            maxLength={maxLength}
            {...rest}
          />
          {secureTextEntry && (
            <TouchableOpacity
              className="absolute right-2 top-2.5"
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff size={20} color={isDarkMode ? "#ffffff" : "#000000"} />
              ) : (
                <Eye size={20} color={isDarkMode ? "#ffffff" : "#000000"} />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default CustomInput;
