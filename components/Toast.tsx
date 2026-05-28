import { ToastItem } from "@/constants/toast/ToastContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, useColorScheme, View } from "react-native";

const TOAST_CONFIG = {
  success: {
    iconName: "checkmark-circle",
    color: "#065f46",
    lightBg: "#ECFDF5",
    darkBg: "#065f4633",
  },

  error: {
    iconName: "close-circle",
    color: "#EF4444",
    lightBg: "#FEF2F2",
    darkBg: "#ef444425",
  },

  warning: {
    iconName: "alert-triangle",
    color: "#D97706",
    lightBg: "#FFFBEB",
    darkBg: "#451A03",
  },

  info: {
    iconName: "information-circle",
    color: "#065F46",
    lightBg: "#ECFDF5",
    darkBg: "#022C22",
  },
};

interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const Toast = ({ toast, onDismiss }: ToastProps) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const translateY = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const duration = toast.duration ?? 4000;

  const cfg = TOAST_CONFIG[toast.type];

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        damping: 18,
        stiffness: 200,
        useNativeDriver: true,
      }),

      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      dismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 20,
        duration: 180,
        useNativeDriver: true,
      }),

      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss(toast.id));
  };

  return (
    //     <View className="flex-row items-center gap-2 bg-brand/20 border-l-4 border-brand p-3 rounded">
    //   <Ionicons name="information-circle" size={16} color="#6b7280" />
    //   <Text className="text-primary-foregroundMuted font-PoppinsMedium text-xs">
    //     Usernames can only be changed once every 30 days.
    //   </Text>
    // </View>

    <Animated.View
      className="flex-row items-center gap-2 p-4 rounded w-full"
      style={{
        backgroundColor: isDark ? cfg.darkBg : cfg.lightBg,
        borderLeftColor: cfg.color,
        borderLeftWidth: 4,
        opacity,
        transform: [{ translateY }],
      }}
    >
      <Ionicons name={cfg.iconName as any} size={16} color={cfg.color} />
      <Text className="text-primary-foregroundMuted font-PoppinsMedium text-xs">
        {toast.message}
      </Text>
    </Animated.View>
  );
};

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer = ({ toasts, onDismiss }: ToastContainerProps) => {
  if (!toasts.length) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 32,
    left: 16,
    right: 16,
    alignItems: "center",
    gap: 10,
    zIndex: 9999,
  },

  toast: {
    width: "100%",
    maxWidth: 380,

    flexDirection: "row",
    alignItems: "flex-start",

    gap: 10,

    borderRadius: 12,
    borderLeftWidth: 4,

    paddingVertical: 12,
    paddingHorizontal: 14,

    overflow: "hidden",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,
    shadowRadius: 8,

    elevation: 3,
  },

  body: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 13,
    fontFamily: "Poppins-SemiBold",
    lineHeight: 18,
  },

  desc: {
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginTop: 2,
    lineHeight: 17,
  },
});
