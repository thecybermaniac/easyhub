import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { ToastContext } from "@/constants/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import {
    ArrowLeft,
    Building2,
    CreditCard,
    Phone,
    Tv,
    Zap,
} from "lucide-react-native";
import React, { useContext, useRef, useState } from "react";
import {
    Animated,
    Keyboard,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Types ────────────────────────────────────────────────────────────────────

type ServiceKey = "airtime" | "data" | "tv" | "electricity";

interface ServiceField {
  label: string;
  inputLabel: string;
  placeholder: string;
  keyboardType: "default" | "phone-pad" | "numeric";
  hint: string;
  icon: React.ElementType;
  accentColor: string;
  accentBg: string;
  validate: (val: string) => boolean;
  errorMessage: string;
}

interface ServicePreferenceProps {
  // Pass existing saved preferences so fields are pre-filled
  savedPreferences?: Partial<Record<ServiceKey, string>>;
}

// ─── Service Config ───────────────────────────────────────────────────────────

const SERVICE_CONFIG: Record<ServiceKey, ServiceField> = {
  airtime: {
    label: "Airtime",
    inputLabel: "Default Phone Number",
    placeholder: "e.g. 08012345678",
    keyboardType: "phone-pad",
    hint: "This number will be pre-filled whenever you purchase airtime.",
    icon: Phone,
    accentColor: "#16a34a",
    accentBg: "#f0fdf4",
    validate: (val) => /^\+?[0-9]{7,15}$/.test(val.trim()),
    errorMessage: "Enter a valid phone number (7–15 digits).",
  },
  data: {
    label: "Data",
    inputLabel: "Default Phone Number",
    placeholder: "e.g. 08012345678",
    keyboardType: "phone-pad",
    hint: "This number will be pre-filled whenever you purchase a data bundle.",
    icon: Phone,
    accentColor: "#2563eb",
    accentBg: "#eff6ff",
    validate: (val) => /^\+?[0-9]{7,15}$/.test(val.trim()),
    errorMessage: "Enter a valid phone number (7–15 digits).",
  },
  tv: {
    label: "TV Subscription",
    inputLabel: "Smartcard / IUC Number",
    placeholder: "e.g. 1234567890",
    keyboardType: "numeric",
    hint: "Your smartcard or IUC number will be pre-filled for TV subscription renewals.",
    icon: Tv,
    accentColor: "#7c3aed",
    accentBg: "#faf5ff",
    validate: (val) => /^[0-9]{6,12}$/.test(val.trim()),
    errorMessage: "Enter a valid smartcard / IUC number (6–12 digits).",
  },
  electricity: {
    label: "Electricity",
    inputLabel: "Meter / Account Number",
    placeholder: "e.g. 45012345678",
    keyboardType: "numeric",
    hint: "Your meter or account number will be pre-filled for electricity payments.",
    icon: Zap,
    accentColor: "#d97706",
    accentBg: "#fffbeb",
    validate: (val) => /^[0-9A-Za-z]{6,20}$/.test(val.trim()),
    errorMessage: "Enter a valid meter / account number (6–20 characters).",
  },
};

const SERVICE_KEYS: ServiceKey[] = ["airtime", "data", "tv", "electricity"];

// ─── Single Service Card ──────────────────────────────────────────────────────

interface ServiceCardProps {
  serviceKey: ServiceKey;
  savedValue: string;
  onSaved: (key: ServiceKey, value: string) => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  serviceKey,
  savedValue,
  onSaved,
}) => {
  const { user } = useUser();
  const { setUser } = useUserStore();
  const { showToast } = useContext(ToastContext);

  const config = SERVICE_CONFIG[serviceKey];
  const IconComponent = config.icon;

  const [value, setValue] = useState(savedValue);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const heightAnim = useRef(new Animated.Value(savedValue ? 1 : 0)).current;
  const fadeAnim = useRef(new Animated.Value(savedValue ? 1 : 0)).current;

  const openEditor = () => {
    setIsEditing(true);
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const closeEditor = () => {
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: savedValue ? 1 : 0,
        duration: 220,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: savedValue ? 1 : 0,
        duration: 180,
        useNativeDriver: false,
      }),
    ]).start(() => {
      setIsEditing(false);
      setValue(savedValue); // reset to saved on cancel
      setHasError(false);
    });
  };

  const handleChange = (text: string) => {
    setValue(text);
    setHasError(false);
    if (text.trim().length > 0 && !config.validate(text)) {
      setHasError(true);
    }
  };

  const handleSave = async () => {
    if (!config.validate(value)) {
      setHasError(true);
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const prefKey = `pref_${serviceKey}`;

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.id ?? "",
        data: { [prefKey]: value.trim() },
      });

      setUser((prev) => (prev ? { ...prev, [prefKey]: value.trim() } : prev));

      onSaved(serviceKey, value.trim());

      showToast({
        type: "success",
        message: `${config.label} preference saved!`,
      });

      setIsEditing(false);
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to save. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    Keyboard.dismiss();
    setLoading(true);

    try {
      const prefKey = `pref_${serviceKey}`;

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user?.id ?? "",
        data: { [prefKey]: null },
      });

      setUser((prev) => (prev ? { ...prev, [prefKey]: null } : prev));

      setValue("");
      onSaved(serviceKey, "");

      showToast({
        type: "success",
        message: `${config.label} preference cleared.`,
      });

      setIsEditing(false);

      // Collapse the input area since there's no saved value anymore
      Animated.parallel([
        Animated.timing(heightAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: false,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: false,
        }),
      ]).start();
    } catch (err) {
      showToast({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to clear. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isSaveDisabled =
    loading ||
    value.trim().length === 0 ||
    hasError ||
    value.trim() === savedValue.trim();

  return (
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
      {/* ── Card Header ── */}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={isEditing ? closeEditor : openEditor}
        className="flex-row items-center justify-between px-4 py-4"
      >
        <View className="flex-row items-center gap-3">
          {/* Icon badge */}
          <View
            className="w-10 h-10 rounded-xl items-center justify-center"
            style={{ backgroundColor: config.accentBg }}
          >
            <IconComponent
              size={18}
              color={config.accentColor}
              strokeWidth={2}
            />
          </View>

          <View>
            <Text className="text-sm font-PoppinsSemiBold text-primary-foreground">
              {config.label}
            </Text>
            {savedValue ? (
              <Text
                className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5"
                numberOfLines={1}
              >
                {savedValue}
              </Text>
            ) : (
              <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5">
                Not set
              </Text>
            )}
          </View>
        </View>

        {/* Edit / collapse indicator */}
        <View
          className="px-3 py-1 rounded-full"
          style={{
            backgroundColor: isEditing ? "#f1f5f9" : config.accentBg,
          }}
        >
          <Text
            className="text-xs font-PoppinsMedium"
            style={{ color: isEditing ? "#64748b" : config.accentColor }}
          >
            {isEditing ? "Cancel" : savedValue ? "Edit" : "Set"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* ── Expandable Editor ── */}
      <Animated.View style={{ opacity: fadeAnim }}>
        {isEditing && (
          <View className="px-4 pb-4 gap-3 border-t border-gray-100 dark:border-gray-800 pt-3">
            <CustomInput
              label={config.inputLabel}
              placeholder={config.placeholder}
              value={value}
              onChangeText={handleChange}
              keyboardType={config.keyboardType}
              icon={
                serviceKey === "airtime" || serviceKey === "data"
                  ? Phone
                  : serviceKey === "tv"
                    ? CreditCard
                    : Building2
              }
            />

            {hasError && (
              <Text className="text-xs text-red-500 font-PoppinsRegular -mt-2">
                {config.errorMessage}
              </Text>
            )}

            <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular -mt-1">
              {config.hint}
            </Text>

            <View className="flex-row gap-3 mt-1">
              {/* Clear button — only shown when a value is already saved */}
              {savedValue ? (
                <TouchableOpacity
                  onPress={handleClear}
                  disabled={loading}
                  className="flex-1 border border-red-200 rounded-xl py-3 items-center justify-center"
                  style={{ opacity: loading ? 0.4 : 1 }}
                  activeOpacity={0.8}
                >
                  <Text className="text-sm font-PoppinsMedium text-red-500">
                    Clear
                  </Text>
                </TouchableOpacity>
              ) : null}

              <View className={savedValue ? "flex-[2]" : "flex-1"}>
                <CustomButton
                  label={loading ? "Saving..." : "Save"}
                  onPress={handleSave}
                  isLoading={loading}
                  disabled={isSaveDisabled}
                />
              </View>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

const ServicePreference: React.FC<ServicePreferenceProps> = ({
  savedPreferences = {},
}) => {
  // Track each service's saved value locally so cards reflect saves immediately
  const [preferences, setPreferences] =
    useState<Partial<Record<ServiceKey, string>>>(savedPreferences);

  const handleSaved = (key: ServiceKey, value: string) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
  };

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
            Service Preferences
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Subtitle */}
        <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular mb-5 leading-5">
          Set default details for each service. These will be pre-filled
          automatically when you make a transaction, saving you time.
        </Text>

        {/* Service Cards */}
        {SERVICE_KEYS.map((key) => (
          <ServiceCard
            key={key}
            serviceKey={key}
            savedValue={preferences[key] ?? ""}
            onSaved={handleSaved}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ServicePreference;
