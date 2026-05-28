import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { OTPInput } from "@/components/OTPInput";
import { ToastContext } from "@/constants/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { ArrowLeft, Mail, UserCircle } from "lucide-react-native";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Keyboard,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Field = "username" | "email" | "phone";
type Stage = "input" | "verify";

interface PersonalEditProps {
  field: Field;
  initialValue?: string;
  onSave?: (value: string) => void;
  onVerify?: (code: string) => void;
  onResend?: () => void;
}

const FIELD_CONFIG = {
  username: {
    label: "Username",
    placeholder: "Enter new username",
    keyboardType: "default" as const,
    autoCapitalize: "none" as const,
    hint: "Characters must be minimum of 2, only letters are allowed. It is also recommended to use your real name for a better experience.",
  },
  email: {
    label: "Email Address",
    placeholder: "Enter new email",
    keyboardType: "email-address" as const,
    autoCapitalize: "none" as const,
    hint: "We'll send a verification code to this address",
  },
  phone: {
    label: "Phone Number",
    placeholder: "+1 (000) 000-0000",
    keyboardType: "phone-pad" as const,
    autoCapitalize: "none" as const,
    hint: "Include your country code",
  },
};

// ─── Code Input ───────────────────────────────────────────────────────────────

interface CodeInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}

const CodeInput: React.FC<CodeInputProps> = ({
  value,
  onChange,
  length = 6,
}) => {
  const inputRef = useRef<TextInput>(null);
  const digits = value.split("").slice(0, length);

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => inputRef.current?.focus()}
      className="flex-row justify-between gap-2 mb-6"
    >
      {/* Hidden real input */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        className="absolute opacity-0 w-0 h-0"
        autoFocus
      />

      {Array.from({ length }).map((_, i) => {
        const filled = i < digits.length;
        const active = i === digits.length;
        return (
          <View
            key={i}
            className={[
              "flex-1 aspect-square max-w-[48px] border-2 rounded-xl items-center justify-center",
              filled
                ? "border-gray-900 bg-gray-100"
                : active
                  ? "border-gray-900 bg-white"
                  : "border-gray-200 bg-gray-50",
            ].join(" ")}
          >
            <Text className="text-xl font-bold text-gray-900">
              {digits[i] ?? ""}
            </Text>
            {active && (
              <View className="absolute w-px h-5 bg-gray-900 opacity-80" />
            )}
          </View>
        );
      })}
    </TouchableOpacity>
  );
};

// ─── Shared sub-components ────────────────────────────────────────────────────

const FieldInput: React.FC<{
  value: string;
  onChange: (t: string) => void;
  placeholder: string;
  keyboardType: (typeof FIELD_CONFIG)[Field]["keyboardType"];
  autoCapitalize: "none" | "sentences" | "words" | "characters";
  hasError: boolean;
  autoFocus?: boolean;
}> = ({
  value,
  onChange,
  placeholder,
  keyboardType,
  autoCapitalize,
  hasError,
  autoFocus,
}) => (
  <TextInput
    className={[
      "border-2 rounded-xl px-4 py-3.5 text-base text-gray-900 mb-2",
      hasError ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50",
    ].join(" ")}
    value={value}
    onChangeText={onChange}
    placeholder={placeholder}
    placeholderTextColor="#9CA3AF"
    keyboardType={keyboardType}
    autoCapitalize={autoCapitalize}
    autoFocus={autoFocus}
  />
);

const PrimaryButton: React.FC<{
  label: string;
  onPress: () => void;
  loading: boolean;
  disabled?: boolean;
}> = ({ label, onPress, loading, disabled }) => (
  <TouchableOpacity
    className={[
      "bg-gray-900 rounded-xl py-4 items-center justify-center min-h-[52px]",
      disabled || loading ? "opacity-40" : "opacity-100",
    ].join(" ")}
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
  >
    {loading ? (
      <ActivityIndicator color="#fff" size="small" />
    ) : (
      <Text className="text-white text-base font-bold tracking-wide">
        {label}
      </Text>
    )}
  </TouchableOpacity>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const PersonalEdit: React.FC<PersonalEditProps> = ({
  field,
  initialValue = "",
  onSave,
  onVerify,
  onResend,
}) => {
  const { user } = useUser();
  const { setUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const [stage, setStage] = useState<Stage>("input");
  const [value, setValue] = useState(initialValue);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [success, setSuccess] = useState(false);
  const [hasInvalidUsername, setHasInvalidUsername] = useState(false);
  const [hasInvalidEmail, setHasInvalidEmail] = useState(false);
  const [hasInvalidPhone, setHasInvalidPhone] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const config = FIELD_CONFIG[field];
  const isVerifiable = field === "email" || field === "phone";

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const animateTransition = (callback: () => void) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      callback();
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 260,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleChange = (text: string) => {
    setValue(text);
    setHasInvalidUsername(false);
    setHasInvalidEmail(false);
    setHasInvalidPhone(false);

    const isInvalidUsername = !/^[A-Za-z\s]{2,200}$/.test(text.trim());
    const isInvalidEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
    const isInvalidPhone = !/^\+?[1-9]\d{1,14}$/.test(text.trim());

    if (isInvalidUsername) {
      setHasInvalidUsername(true);
      setLoading(false);
      return;
    }
    if (isInvalidEmail) {
      setHasInvalidEmail(true);
      setLoading(false);
      return;
    }
    if (isInvalidPhone) {
      setHasInvalidPhone(true);
      setLoading(false);
      return;
    }
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    setLoading(true);

    const firstName = value.trim().split(" ")[0];
    const lastName = value.trim().split(" ")[1] || "";

    try {
      await user?.update({ firstName, lastName });

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.id ?? "",
        data: { name: `${firstName} ${lastName}` },
      });

      setUser((prev) =>
        prev ? { ...prev, name: `${firstName} ${lastName}` } : prev,
      );
      showToast({
        type: "success",
        message: "Account name updated successfully!",
      });
      router.push("/(root)/(tabs)");
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "An error occurred. Please try again.",
      });
      return;
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    if (isVerifiable) {
      animateTransition(() => setStage("verify"));
      setCountdown(30);
    } else {
      onSave?.(value);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    onVerify?.(code);
  };

  const handleResend = () => {
    setCountdown(30);
    onResend?.();
  };

  const handleBack = () => {
    setCode("");
    animateTransition(() => setStage("input"));
  };

  // ── Username (single stage) ──────────────────────────────────────────────────
  if (field === "username" && !success) {
    return (
      <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
        <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
          <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              className="flex flex-row gap-2"
            >
              <ArrowLeft color="white" size={20} />
              <Text className="font-PoppinsMedium dark:text-primary-foreground text-base capitalize">
                Edit Account Name
              </Text>
            </TouchableOpacity>
          </View>
          <View className="p-5 gap-4">
            <CustomInput
              label="Account Name"
              placeholder="Enter a new name"
              value={value}
              onChangeText={(text) => handleChange(text)}
              keyboardType="default"
              icon={UserCircle}
            />

            <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular mb-5 -mt-1">
              {config.hint}
            </Text>

            <CustomButton
              label={loading ? "Saving..." : "Save Changes"}
              onPress={handleSubmit}
              isLoading={loading}
              disabled={
                value.trim().length < 3 || loading || !!hasInvalidUsername
              }
              containerClassName="mt-10"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Email / Phone (two-stage) ────────────────────────────────────────────────
  if (field === "email" || field === "phone") {
    return (
      <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
        <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
          <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              className="flex flex-row gap-2"
            >
              <ArrowLeft color="white" size={20} />
              <Text className="font-PoppinsMedium dark:text-primary-foreground text-base capitalize">
                Update {field === "email" ? "Email Address" : "Phone Number"}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="p-5 gap-4">
            {stage === "input" ? (
              <>
                <CustomInput
                  label={config.label}
                  placeholder={config.placeholder}
                  value={value}
                  onChangeText={(text) => handleChange(text)}
                  keyboardType={config.keyboardType}
                  icon={field === "email" ? Mail : UserCircle}
                />

                <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular mb-5 -mt-1">
                  {config.hint}
                </Text>

                <CustomButton
                  label={loading ? "Sending..." : "Send Code"}
                  onPress={handleContinue}
                  isLoading={loading}
                  disabled={
                    value.trim().length < 3 ||
                    loading ||
                    !!hasInvalidEmail ||
                    !!hasInvalidPhone
                  }
                  containerClassName="mt-10"
                />
              </>
            ) : (
              <>
                <Text className="text-2xl font-PoppinsSemiBold text-primary-foreground -tracking-tight">
                  Verify your {field}
                </Text>
                <Text className="text-sm text-primary-foregroundMuted mb-6 font-PoppinsRegular">
                  We sent a 6-digit code to your {field}. Enter it below to
                  complete your update.
                </Text>
                <OTPInput onChange={(code) => setCode(code)} />

                <CustomButton
                  label={loading ? "Verifying..." : "Verify & Update"}
                  onPress={handleVerify}
                  isLoading={loading}
                  disabled={code.trim().length !== 6 || loading}
                  containerClassName="mt-10"
                />

                <View className="flex-row justify-center items-center mt-4">
                  {countdown > 0 ? (
                    <Text className="text-sm text-primary-foregroundMuted">
                      Resend in {countdown}s
                    </Text>
                  ) : (
                    <TouchableOpacity onPress={handleResend}>
                      <Text className="text-sm text-primary-foreground font-PoppinsMedium underline">
                        Resend code
                      </Text>
                    </TouchableOpacity>
                  )}
                  <Text className="text-gray-300 text-base mx-1"> · </Text>
                  <TouchableOpacity onPress={handleBack}>
                    <Text className="text-sm text-primary-foreground font-PoppinsMedium underline">
                      Change {field}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
};

export default PersonalEdit;
