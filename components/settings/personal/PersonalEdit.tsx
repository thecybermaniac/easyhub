import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { OTPInput } from "@/components/OTPInput";
import { ToastContext } from "@/context/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { ArrowLeft, Mail, UserCircle } from "lucide-react-native";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
    Animated,
    Keyboard,
    ScrollView,
    Text,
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

const EMAIL_CHANGE_COOLDOWN_DAYS = 30;
const EMAIL_LAST_CHANGED_KEY = "$updatedAt";

// Returns how many days remain in the cooldown, or 0 if the user can change now
const getDaysRemaining = (lastChangedAt: string | null | undefined): number => {
  if (!lastChangedAt) return 0;
  const last = new Date(lastChangedAt).getTime();
  const now = Date.now();
  const daysPassed = (now - last) / (1000 * 60 * 60 * 24);
  const remaining = EMAIL_CHANGE_COOLDOWN_DAYS - daysPassed;
  return remaining > 0 ? Math.ceil(remaining) : 0;
};

// ─── Main Component ───────────────────────────────────────────────────────────

const PersonalEdit: React.FC<PersonalEditProps> = ({
  field,
  initialValue = "",
  onSave,
  onVerify,
  onResend,
}) => {
  const { user } = useUser();
  const { setUser, user: storeUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const [stage, setStage] = useState<Stage>("input");
  const [value, setValue] = useState(initialValue);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [hasInvalidUsername, setHasInvalidUsername] = useState(false);
  const [hasInvalidEmail, setHasInvalidEmail] = useState(false);
  const [hasInvalidPhone, setHasInvalidPhone] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const config = FIELD_CONFIG[field];

  // ── Cooldown check (email only) ──────────────────────────────────────────────
  // Pull the last-changed timestamp from the store user object
  const daysRemaining =
    field === "email"
      ? getDaysRemaining((storeUser as any)?.[EMAIL_LAST_CHANGED_KEY])
      : 0;
  const isOnCooldown = daysRemaining > 0;

  // ── Countdown timer (OTP resend) ─────────────────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  // ── Stage transition animation ───────────────────────────────────────────────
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

  // ── Field change + validation ────────────────────────────────────────────────
  const handleChange = (text: string) => {
    setValue(text);
    setHasInvalidUsername(false);
    setHasInvalidEmail(false);
    setHasInvalidPhone(false);

    if (field === "username") {
      const invalid = !/^[A-Za-z\s]{2,200}$/.test(text.trim());
      setHasInvalidUsername(invalid);
    }

    if (field === "email") {
      const invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
      setHasInvalidEmail(invalid);
    }

    if (field === "phone") {
      const invalid = !/^\+?[1-9]\d{1,14}$/.test(text.trim());
      setHasInvalidPhone(invalid);
    }
  };

  // ── Username save ────────────────────────────────────────────────────────────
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
    } finally {
      setLoading(false);
    }
  };

  // ── Email: send code ─────────────────────────────────────────────────────────
  const handleContinue = async () => {
    Keyboard.dismiss();
    setLoading(true);

    if (field === "email") {
      // Guard: enforce cooldown before even hitting Clerk
      if (isOnCooldown) {
        showToast({
          type: "error",
          message: `You can only change your email once every ${EMAIL_CHANGE_COOLDOWN_DAYS} days. ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining.`,
        });
        setLoading(false);
        return;
      }

      try {
        const emailAddress = await user?.createEmailAddress({
          email: value.trim(),
        });

        await emailAddress?.prepareVerification({ strategy: "email_code" });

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
      return;
    }

    // Phone: placeholder flow
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    animateTransition(() => setStage("verify"));
    setCountdown(30);
  };

  // ── Email: verify OTP ────────────────────────────────────────────────────────
  const handleVerify = async () => {
    Keyboard.dismiss();
    setLoading(true);

    if (field === "email") {
      try {
        await user?.reload();

        const pendingEmail = user?.emailAddresses.find(
          (e) => e.emailAddress === value.trim(),
        );

        if (!pendingEmail) {
          showToast({
            type: "error",
            message: "Email address not found. Please go back and try again.",
          });
          return;
        }

        const result = await pendingEmail.attemptVerification({ code });

        if (result.verification?.status === "verified") {
          await user?.update({ primaryEmailAddressId: result.id });

          // Stamp the current timestamp so cooldown can be enforced next time
          const now = new Date().toISOString();

          await db.updateRow({
            databaseId: appwriteConfig.dbId,
            tableId: "users",
            rowId: user?.id ?? "",
            data: {
              email: value.trim(),
              [EMAIL_LAST_CHANGED_KEY]: now,
            },
          });

          setUser((prev) =>
            prev
              ? { ...prev, email: value.trim(), [EMAIL_LAST_CHANGED_KEY]: now }
              : prev,
          );

          showToast({
            type: "success",
            message: "Email updated successfully!",
          });
          router.push("/(root)/(tabs)");
        }
      } catch (err) {
        showToast({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : "Verification failed. Please check your code and try again.",
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    // Phone: placeholder flow
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    onVerify?.(code);
  };

  // ── Resend OTP ───────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (field === "email") {
      try {
        const pendingEmail = user?.emailAddresses.find(
          (e) => e.emailAddress === value.trim(),
        );
        await pendingEmail?.prepareVerification({ strategy: "email_code" });
        setCountdown(30);
      } catch (err) {
        showToast({
          type: "error",
          message: "Failed to resend code. Please try again.",
        });
      }
      return;
    }

    setCountdown(30);
    onResend?.();
  };

  // ── Go back to input stage ───────────────────────────────────────────────────
  const handleBack = () => {
    setCode("");
    animateTransition(() => setStage("input"));
  };

  // ── Username (single stage) ──────────────────────────────────────────────────
  if (field === "username") {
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
                value.trim().length < 2 ||
                loading ||
                !!hasInvalidUsername ||
                value.trim() === initialValue.trim()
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
              onPress={stage === "verify" ? handleBack : () => router.back()}
              className="flex flex-row gap-2"
            >
              <ArrowLeft color="white" size={20} />
              <Text className="font-PoppinsMedium dark:text-primary-foreground text-base capitalize">
                Update {field === "email" ? "Email Address" : "Phone Number"}
              </Text>
            </TouchableOpacity>
          </View>

          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="p-5 gap-4"
          >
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

                <Text className="text-xs text-primary-foregroundMuted font-PoppinsRegular -mt-1">
                  {config.hint}
                </Text>

                {/* Cooldown notice */}
                {field === "email" && isOnCooldown && (
                  <View className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                    <Text className="text-xs text-amber-700 font-PoppinsMedium">
                      Email changes are limited to once every{" "}
                      {EMAIL_CHANGE_COOLDOWN_DAYS} days. You can change your
                      email again in{" "}
                      <Text className="font-PoppinsSemiBold">
                        {daysRemaining} day{daysRemaining === 1 ? "" : "s"}
                      </Text>
                      .
                    </Text>
                  </View>
                )}

                <CustomButton
                  label={loading ? "Sending..." : "Send Code"}
                  onPress={handleContinue}
                  isLoading={loading}
                  disabled={
                    value.trim().length < 3 ||
                    loading ||
                    (field === "email" && !!hasInvalidEmail) ||
                    (field === "phone" && !!hasInvalidPhone) ||
                    value.trim() === initialValue.trim() ||
                    (field === "email" && isOnCooldown)
                  }
                  containerClassName="mt-6"
                />
              </>
            ) : (
              <>
                <Text className="text-2xl font-PoppinsSemiBold text-primary-foreground -tracking-tight">
                  Verify your {field}
                </Text>
                <Text className="text-sm text-primary-foregroundMuted mb-6 font-PoppinsRegular">
                  We sent a 6-digit code to{" "}
                  <Text className="font-PoppinsMedium text-primary-foreground">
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
                    <Text className="text-sm text-primary-foregroundMuted font-PoppinsRegular">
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
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    );
  }
};

export default PersonalEdit;
