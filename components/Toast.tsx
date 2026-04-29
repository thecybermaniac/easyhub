import { ToastItem } from "@/constants/toast/ToastContext";
import {
  AlertTriangle,
  CheckCircle,
  Info,
  X,
  XCircle,
} from "lucide-react-native";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle,
    color: "#1D9E75",
    lightBg: "#E1F5EE",
    darkBg: "#085041",
  },
  error: {
    icon: XCircle,
    color: "#E24B4A",
    lightBg: "#FCEBEB",
    darkBg: "#501313",
  },
  warning: {
    icon: AlertTriangle,
    color: "#BA7517",
    lightBg: "#FAEEDA",
    darkBg: "#412402",
  },
  info: {
    icon: Info,
    color: "#378ADD",
    lightBg: "#E6F1FB",
    darkBg: "#042C53",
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
  const progressWidth = useRef(new Animated.Value(100)).current;
  const duration = toast.duration ?? 4000;

  const cfg = TOAST_CONFIG[toast.type];
  const Icon = cfg.icon;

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

    Animated.timing(progressWidth, {
      toValue: 0,
      duration,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(() => dismiss(), duration);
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
    <Animated.View
      style={[
        styles.toast,
        {
          opacity,
          transform: [{ translateY }],
          backgroundColor: isDark ? "#0D0F10" : "#ffffff",
          borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: isDark ? cfg.darkBg : cfg.lightBg },
        ]}
      >
        <Icon size={16} color={cfg.color} strokeWidth={1.75} />
      </View>
      <View style={styles.body}>
        <Text
          style={[styles.title, { color: isDark ? "#ffffff" : "#0f0f0f" }]}
          numberOfLines={1}
        >
          {toast.title}
        </Text>
        {toast.description ? (
          <Text
            style={[
              styles.desc,
              { color: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)" },
            ]}
            numberOfLines={2}
          >
            {toast.description}
          </Text>
        ) : null}
      </View>
      <TouchableOpacity onPress={dismiss} hitSlop={8}>
        <X
          size={14}
          color={isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.3)"}
          strokeWidth={2}
        />
      </TouchableOpacity>

      {/* Progress bar */}
      <Animated.View
        style={[
          styles.progress,
          {
            backgroundColor: cfg.color,
            width: progressWidth.interpolate({
              inputRange: [0, 100],
              outputRange: ["0%", "100%"],
            }),
          },
        ]}
      />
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
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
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
    gap: 8,
    zIndex: 9999,
  },
  toast: {
    width: "100%",
    maxWidth: 380,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 0.5,
    paddingVertical: 12,
    paddingHorizontal: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 4,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  body: { flex: 1, minWidth: 0 },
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
  progress: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 2,
    borderRadius: 0,
  },
});
