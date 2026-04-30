import { icons, type IconBase } from "@/constants";
import { cn } from "@/lib/utils";
import { Transaction } from "@/types/type";
import React from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

type TranxCardProps = Omit<Transaction, "icon"> & { icon: IconBase };

const TranxCard = ({ status, icon, label, date, amount }: TranxCardProps) => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const getStatusColor = () => {
    switch (status) {
      case "pending":
        return "orange";
      case "successful":
        return "green";
      case "failed":
        return "#ef4444";
      default:
        return "orange";
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      className="flex flex-row rounded-xl justify-between items-center"
    >
      <View className="flex flex-row gap-2 items-start">
        <View
          className={cn(
            "rounded-full p-1",
            status === "pending" && "bg-orange-300/50",
            status === "successful" && "bg-green-300/50",
            status === "failed" && "bg-red-300/50",
          )}
        >
          <Image
            source={isDarkMode ? icons[`${icon}Dark`] : icons[icon]}
            resizeMode="contain"
            className="w-3 h-3"
          />
        </View>
        <View>
          <Text className="text-xs font-PoppinsSemiBold dark:text-primary-foreground">
            {label}
          </Text>
          <Text className="text-[10px] font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50">
            {date}
          </Text>
        </View>
      </View>
      <View className="flex flex-col items-end">
        <Text className="font-RobotoMedium text-xs dark:text-primary-foreground tracking-wider">
          ₦
          {Number(amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Text>
        <Text
          className="text-xs font-PoppinsRegular capitalize"
          style={{ color: getStatusColor() }}
        >
          {status}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default TranxCard;
