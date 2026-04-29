import { ConfirmOptions } from "@/constants/toast/ToastContext";
import { AlertTriangle } from "lucide-react-native";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    useColorScheme,
    View,
} from "react-native";

export const ConfirmDialog = ({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
  onCancel,
}: ConfirmOptions) => {
  const isDark = useColorScheme() === "dark";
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
    <Modal transparent animationType="none" visible onRequestClose={onCancel}>
      <TouchableWithoutFeedback onPress={onCancel}>
        <Animated.View style={[styles.backdrop, { opacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.box,
                {
                  transform: [{ scale }],
                  backgroundColor: isDark ? "#1c1c1e" : "#ffffff",
                  borderColor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(0,0,0,0.08)",
                },
              ]}
            >
              <View
                style={[
                  styles.iconWrap,
                  {
                    backgroundColor: isDanger
                      ? isDark
                        ? "#501313"
                        : "#FCEBEB"
                      : isDark
                        ? "#26215C"
                        : "#EEEDFE",
                  },
                ]}
              >
                <AlertTriangle
                  size={18}
                  color={isDanger ? "#E24B4A" : "#7F77DD"}
                  strokeWidth={1.75}
                />
              </View>

              <Text
                style={[
                  styles.title,
                  { color: isDark ? "#ffffff" : "#0f0f0f" },
                ]}
              >
                {title}
              </Text>

              {description ? (
                <Text
                  style={[
                    styles.desc,
                    {
                      color: isDark
                        ? "rgba(255,255,255,0.5)"
                        : "rgba(0,0,0,0.45)",
                    },
                  ]}
                >
                  {description}
                </Text>
              ) : null}

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[
                    styles.btn,
                    {
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(0,0,0,0.04)",
                      borderColor: isDark
                        ? "rgba(255,255,255,0.1)"
                        : "rgba(0,0,0,0.1)",
                    },
                  ]}
                  onPress={onCancel}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.btnText,
                      {
                        color: isDark
                          ? "rgba(255,255,255,0.6)"
                          : "rgba(0,0,0,0.5)",
                      },
                    ]}
                  >
                    {cancelLabel}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.btn,
                    styles.btnPrimary,
                    {
                      backgroundColor: isDanger ? "#E24B4A" : "#065f46",
                    },
                  ]}
                  onPress={onConfirm}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.btnText, { color: "#fff" }]}>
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  box: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 16,
    borderWidth: 0.5,
    padding: 24,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontFamily: "PoppinsMedium",
    lineHeight: 22,
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    fontFamily: "PoppinsRegular",
    lineHeight: 20,
    marginBottom: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 0.5,
  },
  btnPrimary: { borderColor: "transparent" },
  btnText: {
    fontSize: 13,
    fontFamily: "PoppinsMedium",
  },
});
