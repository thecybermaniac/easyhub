import { cn } from "@/lib/utils";
import { CarrierInfo } from "@/types/type";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View
} from "react-native";
import { Separator } from "./ui/separator";

interface InputProps {
  label: string;
  value: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  placeholder?: string;
  keyboardType?: React.ComponentProps<typeof TextInput>["keyboardType"];
  secureTextEntry?: boolean;
  maxLength?: number;
  amountField?: boolean;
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
  carrierInfo,
  onChangeText,
}: InputProps) => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [focus, setFocus] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View>
      <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
        {label}
      </Text>
      <View
        className={cn(
          "border flex flex-row justify-between items-center gap-1 px-3 py-1 rounded-[5px]",
          focus
            ? "border-brand"
            : isDarkMode
              ? "border-primary-foregroundMuted"
              : "border-[#7575758e]",
        )}
      >
        {/* Icon */}
        {Icon && !amountField && (
          <>
            <Icon
              size={22}
              color={focus ? "#065f46" : isDarkMode ? "#6b7280" : "#595F67"}
            />
            <Separator orientation="vertical" className="h-6 mx-2" />
          </>
        )}

        {amountField && (
          <>
            <Text
              className={cn(
                "text-3xl font-RobotoBold",
                focus
                  ? "text-brand"
                  : isDarkMode
                    ? "text-primary-foregroundMuted"
                    : "text-foregroundMuted",
              )}
            >
              ₦
            </Text>
            <Separator orientation="vertical" className="h-6 mx-2" />
          </>
        )}

        {/* {carrierInfo && (
          <>
            <View className="w-8 h-8 rounded-full">
              <Image
                source={getCarrierLogo(carrierInfo.carrier)}
                resizeMode="cover"
                className="w-full h-full rounded-full"
              />
            </View>
            <Separator orientation="vertical" className="h-6 mx-2" />
          </>
        )} */}

        <View className="flex-1 relative">
          {/* Placeholder */}
          {!value && placeholder && (
            <Text className="dark:text-primary-foregroundMuted text-foregroundMuted text-base font-PoppinsMedium absolute top-3.5 left-1.5">
              {placeholder}
            </Text>
          )}
          <TextInput
            value={value}
            onChangeText={onChangeText}
            className="h-12 rounded text-base font-PoppinsMedium pt-3 dark:text-primary-foreground text-primary"
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry && !showPassword}
            maxLength={maxLength}
          />
          {secureTextEntry && (
            <TouchableOpacity
              className="absolute right-2 top-3"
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
