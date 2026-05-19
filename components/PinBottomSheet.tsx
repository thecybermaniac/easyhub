import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetBackdropProps,
    BottomSheetView,
} from "@gorhom/bottom-sheet";
import { X } from "lucide-react-native";
import React, { forwardRef, useCallback, useState } from "react";
import {
    Keyboard,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import CustomButton from "./CustomButton";
import { OTPInput } from "./OTPInput";

interface AppBottomSheetProps {
  onConfirm: (pin: string) => Promise<void>;
}

const PinBottomSheet = forwardRef<BottomSheet, AppBottomSheetProps>(
  ({ onConfirm }, ref) => {
    const [pin, setPin] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [otpKey, setOtpKey] = useState(0); // 👈 add this
    const [isOpen, setIsOpen] = useState(false);

    const handleClose = () => {
      Keyboard.dismiss();
      setPin("");
      setError(null);
      setIsOpen(false);
    };

    const handleCancel = () => {
      Keyboard.dismiss();
      setPin("");
      setError(null);
      setOtpKey((k) => k + 1); // 👈 remounts OTPInput, clearing its state
      setIsOpen(false);
      (ref as React.RefObject<BottomSheet>)?.current?.close();
    };

    const handleAnimate = (fromIndex: number, toIndex: number) => {
      if (toIndex >= 0)
        setIsOpen(true); // 👈 sheet is opening
      else handleClose(); // 👈 sheet is closing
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

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={[530]}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        onClose={handleClose}
        handleIndicatorStyle={[styles.indicatorDark]}
        backgroundStyle={[styles.backgroundDark]}
      >
        <BottomSheetView style={styles.content}>
          <View className="px-8 pt-2 pb-6 gap-4">
            <Text className="text-[17px] font-PoppinsSemiBold text-center text-foreground dark:text-primary-foreground">
              Enter Transaction PIN
            </Text>

            <Text className="text-[13px] font-PoppinsMedium text-center text-foregroundMuted dark:text-primary-foregroundMuted">
              Enter your 4-digit PIN to complete payment
            </Text>

            <OTPInput
              key={otpKey}
              length={4}
              containerClassName="justify-center gap-5"
              onChange={(code) => setPin(code)}
              secureTextEntry
              autoFocus={isOpen}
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

            {/* Close Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              className="items-center justify-center p-2 absolute right-2 dark:bg-background-brandDark rounded-full"
              onPress={handleCancel}
            >
              <X color="#f8f8f880" size={15} />
            </TouchableOpacity>
          </View>
        </BottomSheetView>
      </BottomSheet>
    );
  },
);

export default PinBottomSheet;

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
