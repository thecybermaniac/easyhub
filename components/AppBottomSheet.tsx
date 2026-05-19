import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { X } from "lucide-react-native";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

import CustomButton from "./CustomButton";
import { OTPInput } from "./OTPInput";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type ServiceType = "airtime" | "data" | "tv";

export interface PaymentSummary {
  service: ServiceType;

  product: string;
  customerId: string;

  phone?: string;
  carrier?: string;
  platform?: string;

  package?: string;

  amount: number;
  fee?: number;

  pointsBalance?: number;
  pointsToEarn?: number;

  setTotalAmount?: (amount: number) => void;
}

interface AppBottomSheetProps {
  summary: PaymentSummary;
  onConfirm: (pin: string) => Promise<void>;
  onDismiss?: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage Config
// ─────────────────────────────────────────────────────────────────────────────

type Stage = "summary" | "pin";

const STAGE_HEIGHT: Record<Stage, number> = {
  summary: 520,
  pin: 420,
};

const PIN_LENGTH = 4;

// ─────────────────────────────────────────────────────────────────────────────
// Row Config System
// ─────────────────────────────────────────────────────────────────────────────

type SummaryRow =
  | {
      type: "text";
      label: string;
      key: keyof PaymentSummary;
      accent?: boolean;
      bold?: boolean;
      mono?: boolean;
    }
  | {
      type: "points-toggle";
    }
  | {
      type: "points-earned";
    };

const SERVICE_ROWS: Record<ServiceType, SummaryRow[]> = {
  airtime: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Phone Number",
      key: "phone",
    },
    {
      type: "text",
      label: "Network",
      key: "carrier",
      accent: true,
    },
  ],

  data: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Phone Number",
      key: "phone",
    },
    {
      type: "text",
      label: "Network",
      key: "carrier",
      accent: true,
    },
  ],

  tv: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Smartcard / IUC Number",
      key: "customerId",
    },
    {
      type: "text",
      label: "Package",
      key: "package",
    },
    {
      type: "text",
      label: "Service Platform",
      key: "platform",
    },
  ],
};

const GLOBAL_ROWS: SummaryRow[] = [
  { type: "points-toggle" },
  { type: "points-earned" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const AppBottomSheet = forwardRef<BottomSheet, AppBottomSheetProps>(
  ({ summary, onConfirm, onDismiss }, ref) => {
    const [stage, setStage] = useState<Stage>("summary");
    const [pin, setPin] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [usePoints, setUsePoints] = useState(false);

    const pinRefs = useRef<(TextInput | null)[]>(Array(PIN_LENGTH).fill(null));

    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";

    // ─────────────────────────────────────────────────────────────────────────
    // Computed Values
    // ─────────────────────────────────────────────────────────────────────────

    const effectiveDiscount = usePoints ? (summary.pointsBalance ?? 0) : 0;

    const total = Number(summary.amount) - Number(effectiveDiscount);

    const snapPoints = useMemo(() => [STAGE_HEIGHT[stage]], [stage]);

    const rows = useMemo(
      () => [...SERVICE_ROWS[summary.service], ...GLOBAL_ROWS],
      [summary.service],
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Effects
    // ─────────────────────────────────────────────────────────────────────────

    useEffect(() => {
      if (summary.setTotalAmount) {
        summary.setTotalAmount(total);
      }
    }, [summary, total]);

    // ─────────────────────────────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────────────────────────────

    const fmtAmount = (n: number) =>
      n.toLocaleString(undefined, {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      });

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.55}
          pressBehavior="close"
        />
      ),
      [],
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Handlers
    // ─────────────────────────────────────────────────────────────────────────

    const handlePay = () => {
      setError(null);
      setStage("pin");

      setTimeout(() => {
        pinRefs.current[0]?.focus();
      }, 100);
    };

    const handleCancel = () => {
      (ref as React.RefObject<BottomSheet>)?.current?.close();
    };

    const handleBackToPay = () => {
      setError(null);
      setStage("summary");
    };

    const handleComplete = async () => {
      setIsLoading(true);

      try {
        await onConfirm(pin);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
      }
    };

    const handleClose = () => {
      setStage("summary");
      setError(null);
      setUsePoints(false);

      onDismiss?.();
    };

    // ─────────────────────────────────────────────────────────────────────────
    // Summary Renderer
    // ─────────────────────────────────────────────────────────────────────────

    const renderSummaryRows = () => {
      const visibleRows = rows.filter((row) => {
        if (row.type === "text") {
          const value = summary[row.key];

          return value !== undefined && value !== null && value !== "";
        }

        if (row.type === "points-toggle") {
          return !!summary.pointsBalance;
        }

        if (row.type === "points-earned") {
          return summary.pointsToEarn !== undefined && summary.pointsToEarn > 0;
        }

        return false;
      });

      return visibleRows.map((row, index) => {
        const showDivider = index !== 0;

        let content: React.ReactNode = null;

        // ── Text Rows ────────────────────────────────────────────────────────

        if (row.type === "text") {
          content = (
            <Row
              label={row.label}
              value={String(summary[row.key])}
              accent={row.accent}
              bold={row.bold}
              mono={row.mono}
            />
          );
        }

        // ── Points Toggle ───────────────────────────────────────────────────

        if (row.type === "points-toggle") {
          content = (
            <View className="flex-row justify-between items-center py-[11px]">
              <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                Use Points ({summary.pointsBalance?.toLocaleString()} pts)
              </Text>

              <Switch
                value={usePoints}
                onValueChange={setUsePoints}
                trackColor={{
                  false: "#D1D5DB",
                  true: "#065f46",
                }}
                thumbColor="#FFFFFF"
                className="w-6 h-6"
              />
            </View>
          );
        }

        // ── Points Earned ───────────────────────────────────────────────────

        if (row.type === "points-earned") {
          content = (
            <View className="flex-row justify-between items-center py-[11px]">
              <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                Points to Earn
              </Text>

              <View className="flex-row items-center gap-1 bg-brand/10 px-2.5 py-1 rounded-full">
                <Text className="text-[12px] font-PoppinsSemiBold text-brand">
                  +{summary.pointsToEarn?.toLocaleString()} pts
                </Text>
              </View>
            </View>
          );
        }

        return (
          <React.Fragment key={`${row.type}-${index}`}>
            {showDivider && <Divider />}
            {content}
          </React.Fragment>
        );
      });
    };

    // ─────────────────────────────────────────────────────────────────────────
    // Stage: Summary
    // ─────────────────────────────────────────────────────────────────────────

    const renderSummary = () => (
      <View className="px-5 pt-2 pb-6 gap-4">
        {/* Amount Hero */}
        <View className="items-center pt-1 pb-3">
          <Text className="text-[10px] font-PoppinsSemiBold tracking-widest uppercase text-foregroundMuted dark:text-primary-foregroundMuted mb-2">
            Amount Due
          </Text>

          <View className="flex-row items-center gap-2">
            {usePoints && effectiveDiscount > 0 && (
              <Text className="text-[16px] font-RobotoMedium text-foregroundMuted dark:text-primary-foregroundMuted line-through">
                ₦{fmtAmount(summary.amount)}
              </Text>
            )}

            <Text className="font-RobotoBold tracking-tight text-[34px] text-foreground dark:text-primary-foreground">
              ₦{fmtAmount(total)}
            </Text>
          </View>
        </View>

        {/* Summary Card */}
        <View className="rounded border border-border dark:border-gray-700 px-4 py-1">
          {renderSummaryRows()}
        </View>

        {/* Continue Button */}
        <CustomButton
          label="Continue"
          containerClassName="rounded bg-brand"
          textClassName="text-white"
          onPress={handlePay}
        />

        {/* Close Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          className="items-center justify-center p-2 absolute right-2 dark:bg-background-brandDark rounded-full"
          onPress={handleCancel}
        >
          <X color={isDark ? "#f8f8f880" : "#595F67"} size={15} />
        </TouchableOpacity>
      </View>
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Stage: PIN
    // ─────────────────────────────────────────────────────────────────────────

    const renderPin = () => (
      <View className="px-5 pt-2 pb-6 gap-4">
        <Text className="text-[17px] font-PoppinsSemiBold text-center text-foreground dark:text-primary-foreground mb-1">
          Enter Transaction PIN
        </Text>

        <Text className="text-[13px] font-PoppinsMedium text-center leading-5 text-foregroundMuted dark:text-primary-foregroundMuted">
          Enter your 4-digit PIN to complete payment of{" "}
          <Text className="text-brand font-RobotoBold tracking-wider">
            ₦{fmtAmount(total)}
          </Text>
        </Text>

        <OTPInput
          length={4}
          containerClassName="justify-center gap-5"
          onChange={(code) => setPin(code)}
          secureTextEntry
        />

        {error && (
          <Text className="-mt-2 text-[12px] font-PoppinsMedium text-center text-red-600">
            {error}
          </Text>
        )}

        <View className="mt-10">
          <CustomButton
            disabled={pin.length < 4 || isLoading}
            label={isLoading ? "Processing..." : "Complete Payment"}
            containerClassName="rounded bg-brand"
            textClassName="text-white"
            onPress={handleComplete}
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          className="items-center justify-center py-2"
          onPress={handleBackToPay}
        >
          <Text className="text-[14px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────────────────────────────────

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        onClose={handleClose}
        handleIndicatorStyle={[
          styles.indicator,
          isDark && styles.indicatorDark,
        ]}
        backgroundStyle={[styles.background, isDark && styles.backgroundDark]}
      >
        <BottomSheetView style={styles.content}>
          {stage === "summary" && renderSummary()}
          {stage === "pin" && renderPin()}
        </BottomSheetView>
      </BottomSheet>
    );
  },
);

AppBottomSheet.displayName = "AppBottomSheet";

export default AppBottomSheet;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const Row = ({
  label,
  value,
  bold,
  mono,
  accent,
}: {
  label: string;
  value: string;
  bold?: boolean;
  mono?: boolean;
  accent?: boolean;
}) => (
  <View className="flex-row justify-between items-center py-[11px]">
    <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
      {label}
    </Text>

    <Text
      className={[
        "capitalize",
        mono ? "font-RobotoMono" : "font-PoppinsMedium",

        bold
          ? "font-PoppinsSemiBold text-[14px] text-brand"
          : accent
            ? "text-[13px] text-brand font-PoppinsSemiBold"
            : "text-[13px] text-foreground dark:text-primary-foreground",
      ].join(" ")}
    >
      {value}
    </Text>
  </View>
);

const Divider = () => <View className="h-px bg-border dark:bg-gray-700" />;

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  background: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  backgroundDark: {
    backgroundColor: "#131619",
  },

  indicator: {
    backgroundColor: "#D1D5DB",
    width: 40,
    height: 4,
    borderRadius: 2,
  },

  indicatorDark: {
    backgroundColor: "#4B5563",
  },

  content: {
    flex: 1,
  },
});
