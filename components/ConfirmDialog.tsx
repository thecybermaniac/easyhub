import { ConfirmOptions } from "@/context/toast/ToastContext";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Modal,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

export const ConfirmDialog = ({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  icon,
  onConfirm,
  onCancel,
}: ConfirmOptions) => {
  const scale = useRef(new Animated.Value(0.94)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        damping: 18,
        stiffness: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const isDanger = variant === "danger";

  return (
    <Modal transparent animationType="none" visible>
      <TouchableWithoutFeedback onPress={onCancel}>
        <Animated.View
          className="flex-1 items-center justify-center bg-black/30"
          style={{ opacity }}
        >
          <TouchableWithoutFeedback>
            <Animated.View className="w-full max-w-[345px] flex-col items-center rounded p-6 bg-background-dark-100">
              <View
                className={cn(
                  "mb-4 h-12 w-12 items-center justify-center rounded-full",
                  isDanger ? "bg-red-500/20" : "bg-border/20",
                )}
              >
                <Ionicons
                  name={icon}
                  size={18}
                  color={isDanger ? "#E24B4A" : "#9ca3af"}
                  strokeWidth={1.75}
                />
              </View>

              <Text className="mb-1.5 font-PoppinsMedium text-base leading-6 text-foreground-dark">
                {title}
              </Text>

              {description && (
                <Text className="mb-5 font-PoppinsRegular text-xs text-center leading-5 text-foreground-muted-dark">
                  {description}
                </Text>
              )}

              <View className="mt-1 flex-row gap-2">
                <TouchableOpacity
                  className="flex-1 items-center rounded border py-2.5 border-border bg-background-dark/50"
                  onPress={onCancel}
                  activeOpacity={0.7}
                >
                  <Text className="font-PoppinsMedium text-xs text-foreground-muted-dark">
                    {cancelLabel}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className={cn(
                    "flex-1 items-center rounded py-2.5",
                    isDanger ? "bg-red-500" : "bg-brand",
                  )}
                  onPress={onConfirm}
                  activeOpacity={0.8}
                >
                  <Text className="font-PoppinsMedium text-xs text-white">
                    {confirmLabel}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
