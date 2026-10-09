import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { OTPInput } from "@/components/OTPInput";
import { SelectModal } from "@/components/SelectModal";
import {
  NIGERIA_STATES,
  NIGERIA_STATES_LGA,
} from "@/constants/nigeriaStatesLGA";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import { useUserStore } from "@/store/user-store";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Building,
  Mail,
  Map,
  MapPin,
  Phone,
  UserCircle,
} from "lucide-react-native";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

type Field = "username" | "email" | "phone" | "address";
type Stage = "input" | "verify";

const FIELD_CONFIG: Record<
  Field,
  {
    label: string;
    placeholder: string;
    keyboardType: "default" | "email-address" | "phone-pad";
    autoCapitalize: "none" | "sentences" | "words" | "characters";
    hint: string;
    icon: React.ComponentType<any>;
    title: string;
    cooldownKey: string;
  }
> = {
  username: {
    label: "Account Name",
    placeholder: "Enter a new name",
    keyboardType: "default",
    autoCapitalize: "words",
    hint: "Characters must be minimum of 2, only letters are allowed. It is also recommended to use your real name for a better experience.",
    icon: UserCircle,
    title: "Edit Account Name",
    cooldownKey: "name_last_changed",
  },
  email: {
    label: "Email Address",
    placeholder: "Enter new email",
    keyboardType: "email-address",
    autoCapitalize: "none",
    hint: "We'll send a verification code to this address",
    icon: Mail,
    title: "Update Email Address",
    cooldownKey: "email_last_changed",
  },
  phone: {
    label: "Phone Number",
    placeholder: "+234 (000) 000-0000",
    keyboardType: "phone-pad",
    autoCapitalize: "none",
    hint: "We'll send a verification code to this number",
    icon: Phone,
    title: "Update Phone Number",
    cooldownKey: "phone_last_changed",
  },
  address: {
    label: "Address",
    placeholder: "Enter your full address",
    keyboardType: "default",
    autoCapitalize: "sentences",
    hint: "Enter your full residential or mailing address",
    icon: MapPin,
    title: "Update Address",
    cooldownKey: "address_last_changed",
  },
};

const CHANGE_COOLDOWN_DAYS = 30;

const getDaysRemaining = (lastChangedAt: string | null | undefined): number => {
  if (!lastChangedAt) return 0;
  const last = new Date(lastChangedAt).getTime();
  const now = Date.now();
  const daysPassed = (now - last) / (1000 * 60 * 60 * 24);
  const remaining = CHANGE_COOLDOWN_DAYS - daysPassed;
  return remaining > 0 ? Math.ceil(remaining) : 0;
};

const apiCall = async (
  method: "PATCH" | "POST",
  path: string,
  body: Record<string, string>,
  token: string,
) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? "Something went wrong.");
  }

  return data;
};

const buildAuthProvider = (token: string) => ({
  updateName: async (firstName: string, lastName: string) => {
    return apiCall(
      "PATCH",
      "/user/name",
      { name: `${firstName} ${lastName}`.trim() },
      token,
    );
  },

  createAndSendEmailOTP: async (email: string) => {
    return apiCall("POST", "/user/email/send-otp", { email }, token);
  },

  verifyEmailOTP: async (email: string, code: string) => {
    return apiCall("POST", "/user/email/verify-otp", { email, code }, token);
    // Returns: { message, email, email_last_changed }
  },

  resendEmailOTP: async (email: string) => {
    return apiCall("POST", "/user/email/send-otp", { email }, token);
  },

  sendPhoneOTP: async (phone: string) => {
    return apiCall("POST", "/user/phone/send-otp", { phone }, token);
  },

  verifyPhoneOTP: async (phone: string, code: string) => {
    return apiCall("POST", "/user/phone/verify-otp", { phone, code }, token);
    // Returns: { message, phone, phone_last_changed }
  },

  resendPhoneOTP: async (phone: string) => {
    return apiCall("POST", "/user/phone/send-otp", { phone }, token);
  },

  updateAddress: async (address: string, state: string, lga: string) => {
    return apiCall("PATCH", "/user/address", { address, state, lga }, token);
  },
});

// ─── Main Component ──────────────────────────────────────────────────────────

const ProfileEdit = () => {
  const { field } = useLocalSearchParams<{ field: Field }>();
  const { setUser, user: storeUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const { token } = useAuth();

  const authProvider = buildAuthProvider(token!);

  const [stage, setStage] = useState<Stage>("input");
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [hasInvalidUsername, setHasInvalidUsername] = useState(false);
  const [hasInvalidEmail, setHasInvalidEmail] = useState(false);
  const [hasInvalidPhone, setHasInvalidPhone] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const [stateOfResidence, setStateOfResidence] = useState<string | null>(
    storeUser?.state ?? null,
  );
  const [lga, setLga] = useState<string | null>(storeUser?.lga ?? null);
  const [stateModalVisible, setStateModalVisible] = useState(false);
  const [lgaModalVisible, setLgaModalVisible] = useState(false);

  const availableLGAs = useMemo(
    () =>
      stateOfResidence ? (NIGERIA_STATES_LGA[stateOfResidence] ?? []) : [],
    [stateOfResidence],
  );

  const safeField: Field =
    field && field in FIELD_CONFIG ? (field as Field) : "username";
  const config = FIELD_CONFIG[safeField];

  const initialValue: string = (() => {
    if (!storeUser) return "";
    switch (safeField) {
      case "username":
        return storeUser.name ?? "";
      case "email":
        return storeUser.email ?? "";
      case "phone":
        return storeUser.phone.replace("+234", "") ?? "";
      case "address":
        return storeUser.address ?? "";
      default:
        return "";
    }
  })();

  useEffect(() => {
    setValue(initialValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Cooldown check (all fields) ─────────────────────────────────────────────
  const daysRemaining = getDaysRemaining(
    (storeUser as any)?.[config.cooldownKey],
  );
  const isOnCooldown = daysRemaining > 0;

  // ── Countdown timer (OTP resend) ────────────────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // ── Stage transition animation ──────────────────────────────────────────────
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

  // ── Field change + validation ───────────────────────────────────────────────
  const handleChange = (text: string) => {
    setValue(text);
    setHasInvalidUsername(false);
    setHasInvalidEmail(false);
    setHasInvalidPhone(false);

    if (safeField === "username") {
      setHasInvalidUsername(!/^[A-Za-z\s]{2,200}$/.test(text.trim()));
    }
    if (safeField === "email") {
      setHasInvalidEmail(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim()));
    }
    if (safeField === "phone") {
      setHasInvalidPhone(!/^\+?[1-9]\d{1,14}$/.test(text.trim()));
    }
  };

  // ── Stamp cooldown using the server-returned timestamp ──────────────────────
  const stampCooldown = (serverTimestamp: string) => {
    setUser((prev) =>
      prev ? { ...prev, [config.cooldownKey]: serverTimestamp } : prev,
    );
  };

  // ── Username save ───────────────────────────────────────────────────────────
  const handleSubmitUsername = async () => {
    Keyboard.dismiss();
    setLoading(true);
    const firstName = value.trim().split(" ")[0];
    const lastName = value.trim().split(" ")[1] ?? "";
    const fullName = `${firstName} ${lastName}`.trim();
    try {
      const data = await authProvider.updateName(firstName, lastName);
      setUser((prev) => (prev ? { ...prev, name: fullName } : prev));
      stampCooldown(data.username_last_changed);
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
    } finally {
      setLoading(false);
    }
  };

  // ── Address save ────────────────────────────────────────────────────────────
  const handleSubmitAddress = async () => {
    Keyboard.dismiss();
    if (!stateOfResidence || !lga) {
      showToast({
        type: "error",
        message: "Please select your state and LGA.",
      });
      return;
    }
    setLoading(true);
    try {
      const data = await authProvider.updateAddress(
        value.trim(),
        stateOfResidence,
        lga,
      );
      setUser((prev) =>
        prev
          ? {
              ...prev,
              address: value.trim(),
              state: stateOfResidence,
              lga,
            }
          : prev,
      );
      stampCooldown(data.address_last_changed);
      showToast({ type: "success", message: "Address updated successfully!" });
      router.push("/(root)/(tabs)");
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Email / Phone: send OTP ─────────────────────────────────────────────────
  const handleContinue = async () => {
    Keyboard.dismiss();

    // Guard before setting loading so the button doesn't get stuck
    if (isOnCooldown) {
      showToast({
        type: "error",
        message: `You can only change this once every ${CHANGE_COOLDOWN_DAYS} days. ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining.`,
      });
      return;
    }

    setLoading(true);
    try {
      if (safeField === "email") {
        await authProvider.createAndSendEmailOTP(value.trim());
      } else {
        // Restore +234 prefix stripped for display before sending to server
        const phone = value.trim().startsWith("+")
          ? value.trim()
          : `+234${value.trim()}`;
        await authProvider.sendPhoneOTP(phone);
      }
      animateTransition(() => setStage("verify"));
      setCountdown(30);
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to send verification code. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Verify OTP ──────────────────────────────────────────────────────────────
  const handleVerify = async () => {
    Keyboard.dismiss();
    setLoading(true);
    try {
      if (safeField === "email") {
        const data = await authProvider.verifyEmailOTP(value.trim(), code);
        setUser((prev) => (prev ? { ...prev, email: value.trim() } : prev));
        stampCooldown(data.email_last_changed);
        showToast({ type: "success", message: "Email updated successfully!" });
      } else {
        const phone = value.trim().startsWith("+")
          ? value.trim()
          : `+234${value.trim()}`;
        const data = await authProvider.verifyPhoneOTP(phone, code);
        setUser((prev) => (prev ? { ...prev, phone: data.phone } : prev));
        stampCooldown(data.phone_last_changed);
        showToast({
          type: "success",
          message: "Phone number updated successfully!",
        });
      }
      router.push("/(root)/(tabs)");
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Verification failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────────
  const handleResend = async () => {
    try {
      if (safeField === "email") {
        await authProvider.resendEmailOTP(value.trim());
      } else {
        const phone = value.trim().startsWith("+")
          ? value.trim()
          : `+234${value.trim()}`;
        await authProvider.resendPhoneOTP(phone);
      }
      setCountdown(30);
    } catch {
      showToast({
        type: "error",
        message: "Failed to resend code. Please try again.",
      });
    }
  };

  const handleBack = () => {
    setCode("");
    animateTransition(() => setStage("input"));
  };

  // ── Shared header ───────────────────────────────────────────────────────────
  const Header = ({ onPress }: { onPress: () => void }) => (
    <View className="flex flex-row justify-between items-center p-4 bg-background-dark-100">
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        className="flex flex-row gap-2"
      >
        <ArrowLeft color="white" size={20} />
        <Text className="font-PoppinsMedium text-foreground-dark text-base">
          {config.title}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // ── Username (single-stage) ─────────────────────────────────────────────────
  if (safeField === "username") {
    return (
      <SafeAreaView className="bg-background-dark flex-1">
        <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
          <Header onPress={() => router.back()} />
          <View className="p-5 gap-4">
            <CustomInput
              label={config.label}
              placeholder={config.placeholder}
              value={value}
              onChangeText={handleChange}
              keyboardType={config.keyboardType}
              autoCapitalize={config.autoCapitalize}
              icon={config.icon}
            />
            <Text className="text-xs text-foreground-muted-dark font-PoppinsRegular mb-5 -mt-1">
              {config.hint}
            </Text>
            <CustomButton
              label={loading ? "Saving..." : "Save Changes"}
              onPress={handleSubmitUsername}
              isLoading={loading}
              disabled={
                value.trim().length < 2 ||
                loading ||
                hasInvalidUsername ||
                isOnCooldown ||
                value.trim() === initialValue.trim()
              }
              containerClassName="mt-10"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Address (single-stage) ──────────────────────────────────────────────────
  if (safeField === "address") {
    return (
      <SafeAreaView className="bg-background-dark flex-1">
        <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
          <Header onPress={() => router.back()} />
          <View className="p-5 gap-4">
            <CustomInput
              label="Residential Address"
              placeholder="Enter your street address"
              value={value}
              onChangeText={handleChange}
              keyboardType="default"
              autoCapitalize="words"
              icon={MapPin}
            />

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStateModalVisible(true)}
            >
              <View pointerEvents="none">
                <CustomInput
                  label="State of Residence"
                  value={stateOfResidence ?? ""}
                  placeholder="Select state"
                  editable={false}
                  icon={Map}
                  onChangeText={() => {}}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              disabled={!stateOfResidence}
              onPress={() => setLgaModalVisible(true)}
            >
              <View pointerEvents="none">
                <CustomInput
                  label="LGA"
                  value={lga ?? ""}
                  placeholder={
                    stateOfResidence ? "Select LGA" : "Select a state first"
                  }
                  editable={false}
                  icon={Building}
                  onChangeText={() => {}}
                />
              </View>
            </TouchableOpacity>

            <Text className="text-xs text-foreground-muted-dark font-PoppinsRegular -mt-1">
              {config.hint}
            </Text>

            <CustomButton
              label={loading ? "Saving..." : "Save Changes"}
              onPress={handleSubmitAddress}
              isLoading={loading}
              disabled={
                value.trim().length < 5 ||
                !stateOfResidence ||
                !lga ||
                loading ||
                isOnCooldown
              }
              containerClassName="mt-6"
            />
          </View>
        </ScrollView>

        <SelectModal
          visible={stateModalVisible}
          title="Select State"
          options={NIGERIA_STATES}
          selected={stateOfResidence}
          onClose={() => setStateModalVisible(false)}
          onSelect={(val) => {
            setStateOfResidence(val);
            setLga(null); // reset LGA when state changes
          }}
        />

        <SelectModal
          visible={lgaModalVisible}
          title="Select LGA"
          options={availableLGAs}
          selected={lga}
          onClose={() => setLgaModalVisible(false)}
          onSelect={setLga}
        />
      </SafeAreaView>
    );
  }

  // ── Email / Phone (two-stage) ───────────────────────────────────────────────
  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        <Header
          onPress={stage === "verify" ? handleBack : () => router.back()}
        />

        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          className="p-5 gap-4"
        >
          {stage === "input" ? (
            <>
              <CustomInput
                label={config.label}
                placeholder={config.placeholder}
                value={value}
                onChangeText={handleChange}
                keyboardType={config.keyboardType}
                autoCapitalize={config.autoCapitalize}
                icon={config.icon}
                phoneField={safeField === "phone"}
              />
              <Text className="text-xs text-foreground-muted-dark font-PoppinsRegular -mt-1">
                {config.hint}
              </Text>

              <CustomButton
                label={loading ? "Sending..." : "Send Code"}
                onPress={handleContinue}
                isLoading={loading}
                disabled={
                  value.trim().length < 3 ||
                  loading ||
                  (safeField === "email" && hasInvalidEmail) ||
                  (safeField === "phone" && hasInvalidPhone) ||
                  isOnCooldown ||
                  value.trim() === initialValue.trim()
                }
                containerClassName="mt-6"
              />
            </>
          ) : (
            <>
              <Text className="text-2xl font-PoppinsSemiBold text-foreground-dark -tracking-tight">
                Verify your {safeField}
              </Text>
              <Text className="text-sm text-foreground-muted-dark mb-6 font-PoppinsRegular">
                We sent a 6-digit code to{" "}
                <Text className="font-PoppinsMedium text-foreground-dark">
                  {value.trim()}
                </Text>
                . Enter it below to complete your update.
              </Text>

              <OTPInput onChange={(otp) => setCode(otp)} />

              <CustomButton
                label={loading ? "Verifying..." : "Verify & Update"}
                onPress={handleVerify}
                isLoading={loading}
                disabled={code.trim().length !== 6 || loading}
                containerClassName="mt-10"
              />

              <View className="flex-row justify-center items-center mt-4">
                {countdown > 0 ? (
                  <Text className="text-sm text-foreground-muted-dark font-PoppinsRegular">
                    Resend in {countdown}s
                  </Text>
                ) : (
                  <TouchableOpacity onPress={handleResend}>
                    <Text className="text-sm text-foreground-dark font-PoppinsMedium underline">
                      Resend code
                    </Text>
                  </TouchableOpacity>
                )}
                <Text className="text-gray-600 text-base mx-1"> · </Text>
                <TouchableOpacity onPress={handleBack}>
                  <Text className="text-sm text-foreground-dark font-PoppinsMedium underline">
                    Change {safeField}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileEdit;
