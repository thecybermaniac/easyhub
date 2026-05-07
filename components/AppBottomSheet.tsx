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

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PaymentSummary {
  /** e.g. "Airtime Top-up", "Data Bundle" */
  product: string;
  /** The customer/account identifier displayed in the summary */
  customerId: string;
  /** Optional — shown as the "Network" row when provided */
  carrier?: string;
  amount: number;
  fee?: number;
  /** Monetary value of the discount/points applied */
  discount?: number;
  /** Points balance the user currently has */
  pointsBalance?: number;
  /** Points the user will earn from this transaction */
  pointsToEarn?: number;

  setTotalAmount: (amount: number) => void;
}

interface AppBottomSheetProps {
  summary: PaymentSummary;
  /** Called with the entered PIN — throw an Error to surface it inline */
  onConfirm: (pin: string) => Promise<void>;
  /** Called when the sheet is fully dismissed */
  onDismiss?: () => void;
}

// ─── Stage config ─────────────────────────────────────────────────────────────

type Stage = "summary" | "pin";

const STAGE_HEIGHT: Record<Stage, number> = {
  summary: 520,
  pin: 420,
};

const PIN_LENGTH = 4;

// ─── Component ────────────────────────────────────────────────────────────────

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

    // Discount is only applied when the toggle is on
    const effectiveDiscount = usePoints ? (summary.pointsBalance ?? 0) : 0;
    const total = Number(summary.amount) - Number(effectiveDiscount);

    const snapPoints = useMemo(() => [STAGE_HEIGHT[stage]], [stage]);

    useEffect(() => {
      summary.setTotalAmount(total);
    }, [summary, total]);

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

    const fmtAmount = (n: number) =>
      n.toLocaleString(undefined, {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
      });

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handlePay = () => {
      setError(null);
      setStage("pin");
      setTimeout(() => pinRefs.current[0]?.focus(), 100);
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

    // ── Stage: Summary ────────────────────────────────────────────────────────

    const renderSummary = () => (
      <View className="px-5 pt-2 pb-6 gap-4">
        {/* ── Amount Hero ── */}
        <View className="items-center pt-1 pb-3">
          <Text className="text-[10px] font-PoppinsSemiBold tracking-widest uppercase text-foregroundMuted dark:text-primary-foregroundMuted mb-2">
            Amount Due
          </Text>

          <View className="flex-row items-center gap-2">
            {/* Original amount — struck through when discount active */}
            {usePoints && effectiveDiscount > 0 && (
              <Text className="text-[16px] font-RobotoMedium text-foregroundMuted dark:text-primary-foregroundMuted line-through">
                ₦{fmtAmount(summary.amount)}
              </Text>
            )}

            {/* Current / discounted amount */}
            <Text className="font-RobotoBold tracking-tight text-[34px] text-foreground dark:text-primary-foreground">
              ₦{fmtAmount(total)}
            </Text>
          </View>
        </View>

        {/* ── Summary Rows ── */}
        <View className="rounded border border-border dark:border-gray-700 px-4 py-1">
          {/* Product */}
          <Row label="Product" value={summary.product} />

          {/* Customer ID */}
          <Divider />
          <Row label="Customer ID" value={summary.customerId} />

          {/* Network — conditional */}
          <Divider />
          {!!summary.carrier && (
            <>
              <Row label="Network" value={summary.carrier} accent />
            </>
          )}

          {/* Use Points — conditional */}
          {summary.pointsBalance && (
            <>
              <Divider />
              <View className="flex-row justify-between items-center py-[11px]">
                <View>
                  <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                    Use Points{" "}
                    {`(${summary.pointsBalance.toLocaleString()} pts)`}
                  </Text>
                </View>
                <Switch
                  value={usePoints}
                  onValueChange={setUsePoints}
                  trackColor={{ false: "#D1D5DB", true: "#065f46" }}
                  thumbColor="#FFFFFF"
                  className="w-6 h-6"
                />
              </View>
            </>
          )}

          {/* Points to Earn — conditional */}
          {summary.pointsToEarn !== undefined && summary.pointsToEarn > 0 && (
            <>
              <Divider />
              <View className="flex-row justify-between items-center py-[11px]">
                <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                  Points to Earn
                </Text>
                <View className="flex-row items-center gap-1 bg-brand/10 px-2.5 py-1 rounded-full">
                  <Text className="text-[12px] font-PoppinsSemiBold text-brand">
                    +{summary.pointsToEarn.toLocaleString()} pts
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        <CustomButton
          label="Continue"
          containerClassName="rounded bg-brand"
          textClassName="text-white"
          onPress={handlePay}
        />

        {/* Cancel */}
        <TouchableOpacity
          activeOpacity={0.7}
          className="items-center justify-center p-2 absolute right-2 dark:bg-background-brandDark rounded-full"
          onPress={handleCancel}
        >
          <X color={isDark ? "#f8f8f880" : "#595F67"} size={15} />
        </TouchableOpacity>
      </View>
    );

    // ── Stage: PIN ────────────────────────────────────────────────────────────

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── Minimal StyleSheet ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  background: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  backgroundDark: { backgroundColor: "#131619" },
  indicator: {
    backgroundColor: "#D1D5DB",
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  indicatorDark: { backgroundColor: "#4B5563" },
  content: { flex: 1 },
});
