import { cn } from "@/lib/utils";
import { DataVariation } from "@/types/type";
import { Check, Wifi, X } from "lucide-react-native";
import React from "react";
import {
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface DataPlanSheetProps {
  visible: boolean;
  plans: DataVariation[];
  selectedId: number | null;
  onSelect: (plan: DataVariation) => void;
  onClose: () => void;
  isDarkMode: boolean;
}

const DataPlanSheet = ({
  visible,
  plans,
  selectedId,
  onSelect,
  onClose,
  isDarkMode,
}: DataPlanSheetProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* Dim backdrop — tapping it closes the sheet */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/50" />
      </TouchableWithoutFeedback>

      {/* Sheet panel */}
      <View
        className="bg-white dark:bg-background-dark rounded-t-2xl"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        {/* Handle + header */}
        <View className="items-center pt-3 pb-1">
          <View className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
        </View>
        <View className="flex-row justify-between items-center px-4 py-3">
          <Text className="font-PoppinsSemiBold text-base text-primary dark:text-white">
            Select Data Plan
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="w-8 h-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
          >
            <X size={16} color={isDarkMode ? "#9CA3AF" : "#6B7280"} />
          </TouchableOpacity>
        </View>

        {/* Plan list */}
        <FlatList
          data={plans}
          keyExtractor={(item) => item.variation_id.toString()}
          style={{ maxHeight: 420 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: plan }) => {
            const isSelected = plan.variation_id === selectedId;

            return (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onSelect(plan)}
                className={cn(
                  "flex-row items-center p-4 rounded border",
                  isSelected
                    ? "border-brand bg-brand/10 dark:bg-brand/20"
                    : "border-border dark:border-gray-700",
                )}
              >
                {/* Icon */}
                <View
                  className={cn(
                    "w-10 h-10 rounded items-center justify-center mr-3",
                    isSelected
                      ? "bg-brand/20 dark:bg-brand/30"
                      : "bg-gray-100 dark:bg-gray-800",
                  )}
                >
                  <Wifi
                    size={16}
                    color={
                      isSelected
                        ? "#065f46"
                        : isDarkMode
                          ? "#9CA3AF"
                          : "#6B7280"
                    }
                  />
                </View>

                {/* Plan info */}
                <View className="flex-1">
                  <Text
                    className={cn(
                      "font-PoppinsSemiBold text-sm capitalize",
                      isSelected
                        ? "text-brand"
                        : "text-primary dark:text-white",
                    )}
                  >
                    {plan.bundle_name}
                  </Text>
                  <Text className="font-PoppinsMedium text-xs text-foregroundMuted dark:text-gray-400 mt-0.5">
                    {plan.validity}
                  </Text>
                </View>

                <View className="flex-row items-center gap-2">
                  <Text
                    className={cn(
                      "text-sm font-RobotoBold tracking-wide",
                      isSelected
                        ? "text-brand"
                        : "text-foregroundMuted dark:text-gray-300",
                    )}
                  >
                    ₦{plan.price.toLocaleString()}
                  </Text>

                  {/* Selection indicator */}
                  <View
                    className={cn(
                      "w-5 h-5 rounded-full border-2 items-center justify-center",
                      isSelected
                        ? "border-brand bg-brand"
                        : "border-gray-300 dark:border-gray-600",
                    )}
                  >
                    {isSelected && <Check size={11} color="white" />}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </Modal>
  );
};

export default DataPlanSheet;
