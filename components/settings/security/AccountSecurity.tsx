import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { ToastContext } from "@/constants/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { saveLoginPreference } from "@/lib/auth";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    Eye,
    EyeOff,
    Hash,
    KeyRound,
    Lock,
    ShieldCheck,
    Unlock,
} from "lucide-react-native";
import React, { useContext, useRef, useState } from "react";
import {
    Animated,
    Keyboard,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Types ────────────────────────────────────────────────────────────────────

type LoginType = "remember" | "always" | "timeout";
type ActiveSection = "login" | "password" | "pin" | null;

interface LoginOption {
  key: LoginType;
  label: string;
  description: string;
  icon: React.ElementType;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const LOGIN_OPTIONS: LoginOption[] = [
  {
    key: "remember",
    label: "Stay signed in",
    description: "You won't be asked for your password until you sign out.",
    icon: Unlock,
  },
  {
    key: "always",
    label: "Always require password",
    description:
      "You'll be asked for your password every time you open the app.",
    icon: Lock,
  },
  {
    key: "timeout",
    label: "Require after 60 minutes",
    description:
      "You'll be asked for your password if the app has been idle for 60 minutes.",
    icon: Clock,
  },
];

const ACCENT = "#111827"; // gray-900 — matches your existing primary button style

// ─── Divider ─────────────────────────────────────────────────────────────────

const SectionDivider = () => (
  <View className="h-px bg-gray-100 dark:bg-gray-800 my-2" />
);

// ─── Section Header ───────────────────────────────────────────────────────────

const SectionHeader: React.FC<{
  icon: React.ElementType;
  title: string;
  subtitle: string;
  isOpen: boolean;
  onPress: () => void;
  badge?: string;
}> = ({ icon: Icon, title, subtitle, isOpen, onPress, badge }) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    className="flex-row items-center justify-between px-4 py-4"
  >
    <View className="flex-row items-center gap-3 flex-1">
      <View className="w-10 h-10 rounded-xl items-center justify-center bg-gray-100 dark:bg-gray-800">
        <Icon size={18} color={ACCENT} strokeWidth={2} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-PoppinsSemiBold text-primary-foreground">
          {title}
        </Text>
        <Text
          className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5"
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
    </View>

    <View
      className="px-3 py-1 rounded-full"
      style={{ backgroundColor: isOpen ? "#f1f5f9" : "#f8fafc" }}
    >
      <Text
        className="text-xs font-PoppinsMedium"
        style={{ color: isOpen ? "#64748b" : ACCENT }}
      >
        {isOpen ? "Cancel" : (badge ?? "Change")}
      </Text>
    </View>
  </TouchableOpacity>
);

// ─── Password Strength Indicator ─────────────────────────────────────────────

const getPasswordStrength = (
  password: string,
): { score: number; label: string; color: string } => {
  if (!password) return { score: 0, label: "", color: "#e5e7eb" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: "Weak", color: "#ef4444" };
  if (score === 2) return { score, label: "Fair", color: "#f97316" };
  if (score === 3) return { score, label: "Good", color: "#eab308" };
  return { score: 4, label: "Strong", color: "#22c55e" };
};

const PasswordStrengthBar: React.FC<{ password: string }> = ({ password }) => {
  const { score, label, color } = getPasswordStrength(password);
  if (!password) return null;

  return (
    <View className="gap-1 mb-1">
      <View className="flex-row gap-1">
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            className="flex-1 h-1 rounded-full"
            style={{ backgroundColor: i <= score ? color : "#e5e7eb" }}
          />
        ))}
      </View>
      <Text className="text-xs font-PoppinsRegular" style={{ color }}>
        {label} password
      </Text>
    </View>
  );
};

// ─── Password Input ───────────────────────────────────────────────────────────

const PasswordInput: React.FC<{
  label: string;
  placeholder: string;
  value: string;
  onChange: (t: string) => void;
  hasError?: boolean;
  autoFocus?: boolean;
}> = ({ label, placeholder, value, onChange, hasError, autoFocus }) => {
  const [visible, setVisible] = useState(false);

  return (
    <View className="gap-1">
      <Text className="text-xs font-PoppinsMedium text-primary-foreground mb-1">
        {label}
      </Text>
      <View className="relative">
        <CustomInput
          label=""
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          keyboardType="default"
          icon={KeyRound}
          secureTextEntry={!visible}
        />
        <TouchableOpacity
          onPress={() => setVisible((v) => !v)}
          className="absolute right-4 top-0 bottom-0 justify-center"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {visible ? (
            <EyeOff size={18} color="#9ca3af" />
          ) : (
            <Eye size={18} color="#9ca3af" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── PIN Input ────────────────────────────────────────────────────────────────

const PinInput: React.FC<{
  label: string;
  value: string;
  onChange: (t: string) => void;
  length?: number;
  autoFocus?: boolean;
}> = ({ label, value, onChange, length = 6, autoFocus }) => {
  const [visible, setVisible] = useState(false);
  const digits = value.split("").slice(0, length);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-xs font-PoppinsMedium text-primary-foreground">
          {label}
        </Text>
        <TouchableOpacity
          onPress={() => setVisible((v) => !v)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {visible ? (
            <EyeOff size={15} color="#9ca3af" />
          ) : (
            <Eye size={15} color="#9ca3af" />
          )}
        </TouchableOpacity>
      </View>

      <View className="flex-row gap-2">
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
              <Text className="text-lg font-bold text-gray-900">
                {filled ? (visible ? digits[i] : "•") : ""}
              </Text>
              {active && (
                <View className="absolute w-px h-4 bg-gray-900 opacity-80" />
              )}
            </View>
          );
        })}
      </View>

      {/* Hidden real input hoisted above */}
      <TextInput
        placeholder=""
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        keyboardType="number-pad"
        className="opacity-0 h-0 absolute"
      />
    </View>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const AccountSecurity = () => {
  const { user } = useUser();
  const { setUser, user: storeUser } = useUserStore();
  const { showToast } = useContext(ToastContext);

  // ── Login preference ─────────────────────────────────────────────────────
  const [loginType, setLoginType] = useState<LoginType>(
    ((storeUser as any)?.login_preference as LoginType) ?? "remember",
  );
  const [savingLogin, setSavingLogin] = useState(false);
  const [pendingLogin, setPendingLogin] = useState<LoginType>(loginType);

  // ── Active section ───────────────────────────────────────────────────────
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);

  // ── Password ─────────────────────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<
    Partial<Record<"current" | "new" | "confirm", string>>
  >({});

  // ── PIN ──────────────────────────────────────────────────────────────────
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinErrors, setPinErrors] = useState<
    Partial<Record<"current" | "new" | "confirm", string>>
  >({});

  // ── Animations ───────────────────────────────────────────────────────────
  // Keep Animated.Values in a stable ref so they're never recreated on render.
  const loginFade = useRef(new Animated.Value(0)).current;
  const passwordFade = useRef(new Animated.Value(0)).current;
  const pinFade = useRef(new Animated.Value(0)).current;

  // Stable map — never rebuilt, so animation refs are never stale.
  const fadeMap = useRef<Record<string, Animated.Value>>({
    login: loginFade,
    password: passwordFade,
    pin: pinFade,
  }).current;

  // Track which sections are mounted (controls conditional render).
  // We keep a section mounted until its fade-out finishes to avoid
  // the "stopTracking of undefined" crash caused by unmounting mid-animation.
  const [mountedSections, setMountedSections] = useState<
    Partial<Record<string, boolean>>
  >({});

  const toggleSection = (section: ActiveSection) => {
    const isOpening = activeSection !== section;

    // Fade out the currently open section, then unmount it
    if (activeSection) {
      const outAnim = fadeMap[activeSection];
      Animated.timing(outAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: false, // must be false when section unmounts mid-anim
      }).start(() => {
        // Only unmount after animation fully completes
        setMountedSections((prev) => ({ ...prev, [activeSection]: false }));
      });
    }

    if (isOpening && section) {
      // Mount immediately, then fade in
      setMountedSections((prev) => ({ ...prev, [section]: true }));
      fadeMap[section].setValue(0);
      setActiveSection(section);
      Animated.timing(fadeMap[section], {
        toValue: 1,
        duration: 240,
        useNativeDriver: false,
      }).start();
    } else {
      setActiveSection(null);
    }
  };

  // ── Save login preference ────────────────────────────────────────────────
  const handleSaveLoginType = async () => {
    Keyboard.dismiss();
    setSavingLogin(true);
    try {
      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.id ?? "",
        data: { login_preference: pendingLogin },
      });

      await saveLoginPreference(pendingLogin);
      setUser((prev) =>
        prev ? { ...prev, login_preference: pendingLogin } : prev,
      );
      setLoginType(pendingLogin);
      showToast({ type: "success", message: "Login preference updated." });
      toggleSection(null);
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to save. Try again.",
      });
      console.error("Error saving login preference:", err);
    } finally {
      setSavingLogin(false);
    }
  };

  // ── Change password ──────────────────────────────────────────────────────
  const validatePassword = (): boolean => {
    const errs: typeof passwordErrors = {};
    if (!currentPassword) errs.current = "Enter your current password.";
    if (newPassword.length < 8)
      errs.new = "Password must be at least 8 characters.";
    if (newPassword === currentPassword)
      errs.new = "New password must differ from the current one.";
    if (newPassword !== confirmPassword)
      errs.confirm = "Passwords do not match.";
    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validatePassword()) return;
    Keyboard.dismiss();
    setPasswordLoading(true);
    try {
      // Clerk re-authentication then update
      await user?.updatePassword({
        currentPassword,
        newPassword,
      });
      showToast({ type: "success", message: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordErrors({});
      toggleSection(null);
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // ── Change transaction PIN ────────────────────────────────────────────────
  const validatePin = (): boolean => {
    const errs: typeof pinErrors = {};
    if (currentPin.length !== 6)
      errs.current = "Enter your current 6-digit PIN.";
    if (newPin.length !== 6) errs.new = "New PIN must be 6 digits.";
    if (newPin === currentPin)
      errs.new = "New PIN must differ from the current one.";
    if (newPin !== confirmPin) errs.confirm = "PINs do not match.";
    setPinErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChangePin = async () => {
    if (!validatePin()) return;
    Keyboard.dismiss();
    setPinLoading(true);
    try {
      // Verify current PIN against stored hash, then save new PIN hash
      // Replace the logic below with your actual PIN verification/hashing strategy
      const storedPin = (storeUser as any)?.transaction_pin;
      if (storedPin && storedPin !== currentPin) {
        setPinErrors({ current: "Incorrect current PIN." });
        return;
      }

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.id ?? "",
        data: { transaction_pin: newPin },
      });
      setUser((prev) => (prev ? { ...prev, transaction_pin: newPin } : prev));
      showToast({
        type: "success",
        message: "Transaction PIN updated successfully!",
      });
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      setPinErrors({});
      toggleSection(null);
    } catch (err) {
      showToast({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update PIN.",
      });
    } finally {
      setPinLoading(false);
    }
  };

  const loginOption = LOGIN_OPTIONS.find((o) => o.key === loginType)!;

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      {/* ── Header ── */}
      <View className="flex flex-row items-center gap-2 p-4 bg-white dark:bg-background-dark">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="flex flex-row gap-2 items-center"
        >
          <ArrowLeft color="white" size={20} />
          <Text className="font-PoppinsMedium dark:text-primary-foreground text-base">
            Account Security
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular mb-5 leading-5">
          Manage how you access your account and keep your transactions secure.
        </Text>

        {/* ════════════════════════════════════════════════════
            SECTION 1 — Login Preference
        ════════════════════════════════════════════════════ */}
        <View
          className="bg-white dark:bg-background-dark rounded-2xl overflow-hidden mb-4"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <SectionHeader
            icon={ShieldCheck}
            title="Login Preference"
            subtitle={loginOption.label}
            isOpen={activeSection === "login"}
            onPress={() => {
              setPendingLogin(loginType);
              toggleSection("login");
            }}
            badge="Update"
          />

          <Animated.View style={{ opacity: loginFade }}>
            {mountedSections["login"] && (
              <View className="px-4 pb-4 gap-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular mb-2">
                  Choose when you want to be asked for your password.
                </Text>

                {LOGIN_OPTIONS.map((option) => {
                  const OptionIcon = option.icon;
                  const selected = pendingLogin === option.key;
                  return (
                    <TouchableOpacity
                      key={option.key}
                      activeOpacity={0.75}
                      onPress={() => setPendingLogin(option.key)}
                      className={[
                        "flex-row items-start gap-3 px-4 py-3.5 rounded-xl border-2",
                        selected
                          ? "border-gray-900 bg-gray-50 dark:bg-gray-800"
                          : "border-gray-100 dark:border-gray-700 bg-white dark:bg-background-dark",
                      ].join(" ")}
                    >
                      <OptionIcon
                        size={18}
                        color={selected ? ACCENT : "#9ca3af"}
                        strokeWidth={2}
                        style={{ marginTop: 1 }}
                      />
                      <View className="flex-1">
                        <Text
                          className={[
                            "text-sm font-PoppinsMedium",
                            selected
                              ? "text-primary-foreground"
                              : "text-primary-foregroundMuted",
                          ].join(" ")}
                        >
                          {option.label}
                        </Text>
                        <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5 leading-4">
                          {option.description}
                        </Text>
                      </View>
                      {selected && (
                        <CheckCircle2
                          size={18}
                          color={ACCENT}
                          strokeWidth={2}
                          style={{ marginTop: 1 }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}

                <CustomButton
                  label={savingLogin ? "Saving..." : "Save Preference"}
                  onPress={handleSaveLoginType}
                  isLoading={savingLogin}
                  disabled={savingLogin || pendingLogin === loginType}
                  containerClassName="mt-3"
                />
              </View>
            )}
          </Animated.View>
        </View>

        {/* ════════════════════════════════════════════════════
            SECTION 2 — Change Password
        ════════════════════════════════════════════════════ */}
        <View
          className="bg-white dark:bg-background-dark rounded-2xl overflow-hidden mb-4"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <SectionHeader
            icon={KeyRound}
            title="Password"
            subtitle="Change your account password"
            isOpen={activeSection === "password"}
            onPress={() => {
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setPasswordErrors({});
              toggleSection("password");
            }}
          />

          <Animated.View style={{ opacity: passwordFade }}>
            {mountedSections["password"] && (
              <View className="px-4 pb-4 gap-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                {/* Current password */}
                <View>
                  <PasswordInput
                    label="Current Password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(t) => {
                      setCurrentPassword(t);
                      setPasswordErrors((e) => ({ ...e, current: undefined }));
                    }}
                    autoFocus
                  />
                  {passwordErrors.current && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {passwordErrors.current}
                    </Text>
                  )}
                </View>

                <SectionDivider />

                {/* New password */}
                <View>
                  <PasswordInput
                    label="New Password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(t) => {
                      setNewPassword(t);
                      setPasswordErrors((e) => ({ ...e, new: undefined }));
                    }}
                  />
                  <View className="mt-2">
                    <PasswordStrengthBar password={newPassword} />
                  </View>
                  {passwordErrors.new && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {passwordErrors.new}
                    </Text>
                  )}
                </View>

                {/* Confirm password */}
                <View>
                  <PasswordInput
                    label="Confirm New Password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(t) => {
                      setConfirmPassword(t);
                      setPasswordErrors((e) => ({ ...e, confirm: undefined }));
                    }}
                  />
                  {passwordErrors.confirm && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {passwordErrors.confirm}
                    </Text>
                  )}
                </View>

                <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular -mt-1 leading-5">
                  Use at least 8 characters with a mix of uppercase, numbers,
                  and symbols for a stronger password.
                </Text>

                <CustomButton
                  label={passwordLoading ? "Updating..." : "Update Password"}
                  onPress={handleChangePassword}
                  isLoading={passwordLoading}
                  disabled={
                    passwordLoading ||
                    !currentPassword ||
                    !newPassword ||
                    !confirmPassword
                  }
                />
              </View>
            )}
          </Animated.View>
        </View>

        {/* ════════════════════════════════════════════════════
            SECTION 3 — Transaction PIN
        ════════════════════════════════════════════════════ */}
        <View
          className="bg-white dark:bg-background-dark rounded-2xl overflow-hidden mb-4"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 6,
            elevation: 2,
          }}
        >
          <SectionHeader
            icon={Hash}
            title="Transaction PIN"
            subtitle="Change your 6-digit transaction PIN"
            isOpen={activeSection === "pin"}
            onPress={() => {
              setCurrentPin("");
              setNewPin("");
              setConfirmPin("");
              setPinErrors({});
              toggleSection("pin");
            }}
          />

          <Animated.View style={{ opacity: pinFade }}>
            {mountedSections["pin"] && (
              <View className="px-4 pb-4 gap-5 border-t border-gray-100 dark:border-gray-800 pt-4">
                {/* Current PIN */}
                <View>
                  <PinInput
                    label="Current PIN"
                    value={currentPin}
                    onChange={(t) => {
                      setCurrentPin(t);
                      setPinErrors((e) => ({ ...e, current: undefined }));
                    }}
                    autoFocus
                  />
                  {pinErrors.current && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {pinErrors.current}
                    </Text>
                  )}
                </View>

                <SectionDivider />

                {/* New PIN */}
                <View>
                  <PinInput
                    label="New PIN"
                    value={newPin}
                    onChange={(t) => {
                      setNewPin(t);
                      setPinErrors((e) => ({ ...e, new: undefined }));
                    }}
                  />
                  {pinErrors.new && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {pinErrors.new}
                    </Text>
                  )}
                </View>

                {/* Confirm PIN */}
                <View>
                  <PinInput
                    label="Confirm New PIN"
                    value={confirmPin}
                    onChange={(t) => {
                      setConfirmPin(t);
                      setPinErrors((e) => ({ ...e, confirm: undefined }));
                    }}
                  />
                  {pinErrors.confirm && (
                    <Text className="text-xs text-red-500 font-PoppinsRegular mt-1">
                      {pinErrors.confirm}
                    </Text>
                  )}
                </View>

                <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular -mt-2 leading-5">
                  Your PIN is used to authorise all transactions. Never share it
                  with anyone.
                </Text>

                <CustomButton
                  label={pinLoading ? "Updating..." : "Update PIN"}
                  onPress={handleChangePin}
                  isLoading={pinLoading}
                  disabled={
                    pinLoading ||
                    currentPin.length !== 6 ||
                    newPin.length !== 6 ||
                    confirmPin.length !== 6
                  }
                />
              </View>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AccountSecurity;
