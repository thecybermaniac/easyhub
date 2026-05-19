import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";
import { Keyboard, TextInput, View } from "react-native";

type OTPInputProps = {
  length?: number;
  onChange?: (code: string) => void;
  containerClassName?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  secureTextEntry?: boolean;
};

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  onChange,
  containerClassName,
  inputClassName,
  autoFocus = false,
  secureTextEntry,
}) => {
  const [code, setCode] = useState<string[]>(Array(length).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const inputsRef = useRef<TextInput[]>([]);

  const BOX_WIDTH = length > 4 ? 42 : 64;
  const BOX_HEIGTH = length > 4 ? 42 : 60;

  useEffect(() => {
    onChange?.(code.join(""));
  }, [code]);

  const applyCode = (digits: string) => {
    const cleaned = digits.replace(/\D/g, "").slice(0, length);
    if (!cleaned) return;

    const newCode = Array(length).fill("");
    cleaned.split("").forEach((d, i) => (newCode[i] = d));
    setCode(newCode);

    const focusTarget = cleaned.length < length ? cleaned.length : length - 1;
    inputsRef.current[focusTarget]?.focus();
    if (cleaned.length === length) Keyboard.dismiss();
  };

  const handleChange = (text: string, index: number) => {
    // Android paste: onChangeText fires with full pasted string
    if (text.length > 1) {
      applyCode(text);
      return;
    }

    // Normal single digit input
    if (/^\d$/.test(text)) {
      const newCode = [...code];
      newCode[index] = text;
      setCode(newCode);
      if (index < length - 1) {
        inputsRef.current[index + 1]?.focus();
      } else {
        Keyboard.dismiss();
      }
    }
  };

  const handleKeyPress = ({ nativeEvent }: any, index: number) => {
    if (nativeEvent.key === "Backspace") {
      const newCode = [...code];
      if (code[index]) {
        // Clear current cell
        newCode[index] = "";
        setCode(newCode);
      } else if (index > 0) {
        // Current cell already empty, clear previous and move back
        newCode[index - 1] = "";
        setCode(newCode);
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View className={cn("flex-row justify-between w-full", containerClassName)}>
      {Array(length)
        .fill(0)
        .map((_, i) => (
          <TextInput
            key={i}
            ref={(ref) => {
              inputsRef.current[i] = ref!;
            }}
            value={code[i]}
            onChangeText={(text) => handleChange(text, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            keyboardType="number-pad"
            maxLength={length}
            autoFocus={autoFocus && i === 0}
            onFocus={() => setFocusedIndex(i)}
            onBlur={() => setFocusedIndex(-1)}
            secureTextEntry={secureTextEntry}
            textContentType="oneTimeCode" // iOS SMS autofill
            autoComplete="one-time-code" // Android SMS autofill
            className={cn(
              "border-2 border-border dark:border-primary-foreground/50 text-xl text-center dark:text-primary-foreground font-PoppinsRegular rounded",
              inputClassName,
              focusedIndex === i && "border-brand-light dark:border-brand",
            )}
            style={{ width: BOX_WIDTH, height: BOX_HEIGTH }}
          />
        ))}
    </View>
  );
};
