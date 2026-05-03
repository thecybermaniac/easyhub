import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import React, {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  StyleSheet,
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
  phoneNumber: string;
  carrier: string;
  amount: number;
  fee?: number;
  discount?: number;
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
  summary: 460,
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

    const pinRefs = useRef<(TextInput | null)[]>(Array(PIN_LENGTH).fill(null));

    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";

    // Recalculate total based on whether the coupon is applied
    const effectiveDiscount = summary.discount ?? 0;
    const total = Number(summary.amount) - Number(effectiveDiscount);

    const snapPoints = useMemo(() => [STAGE_HEIGHT[stage]], [stage]);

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
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    const handleClose = () => {
      setStage("summary");
      setError(null);
      onDismiss?.();
    };

    const handlePinKeyPress = (key: string, index: number) => {
      if (key === "Backspace") {
        if (pin[index]) {
          const next = [...pin];
          next[index] = "";
        } else if (index > 0) {
          const next = [...pin];
          next[index - 1] = "";
          pinRefs.current[index - 1]?.focus();
        }
      }
    };

    // ── Stage: Summary ────────────────────────────────────────────────────────

    const renderSummary = () => (
      <View className="px-5 pt-2 pb-6 gap-4">
        <Text className="text-[17px] font-PoppinsSemiBold text-center text-foreground dark:text-primary-foreground mb-1">
          Purchase Summary
        </Text>

        <View className="rounded-xl border border-border dark:border-gray-700 bg-background dark:bg-background-dark px-4 py-1">
          <Row label="Phone Number" value={summary.phoneNumber} />
          <Divider />
          <Row label="Network" value={summary.carrier} />
          <Divider />
          <Row
            label="Amount"
            value={`${summary.amount.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} NGN`}
          />

          {/* Coupon row — only shown when a discount exists */}
          {!!summary.discount && summary.discount > 0 && (
            <>
              <Divider />
              <Row
                label="Discount"
                value={`-${summary.discount.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} NGN`}
              />
            </>
          )}
          <Divider />
          <Row
            label="Total"
            value={`${total.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} NGN`}
            bold
          />
        </View>

        <CustomButton
          label={`Pay ${total.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })} NGN`}
          containerClassName="rounded bg-brand"
          textClassName="text-white"
          onPress={handlePay}
        />

        <TouchableOpacity
          activeOpacity={0.7}
          className="items-center justify-center py-2"
          onPress={handleCancel}
        >
          <Text className="text-[14px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
            Cancel
          </Text>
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
            ₦
            {total.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })}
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
}: {
  label: string;
  value: string;
  bold?: boolean;
}) => (
  <View className="flex-row justify-between items-center py-[11px]">
    <Text className="text-[13px] font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
      {label}
    </Text>
    <Text
      className={`text-[13px] font-PoppinsMedium
        ${bold ? "font-PoppinsSemiBold text-[14px] text-brand" : "text-foreground dark:text-primary-foreground"}`}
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
