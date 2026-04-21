import { cn } from "@/lib/utils";
import React from "react";
import { Platform, Text, TextInput, View } from "react-native";

function Input({
  className,
  placeholder,
  placeholderClassName,
  placeholderPosition,
  value,
  onChangeText,
  ...props
}: React.ComponentProps<typeof TextInput>) {
  return (
    <View className="relative w-full">
      {/* Option B: overlay placeholder */}
      {!value && placeholder && (
        <Text
          className={cn(
            "absolute left-3 top-3 font-PoppinsRegular text-foregroundMuted text-sm dark:text-primary-foreground/50 z-10",
            placeholderPosition === "md" &&
              "font-PoppinsMedium top-3.5 left-16 text-base",
            placeholderPosition === "lg" &&
              "font-PoppinsMedium top-3.5 left-[7rem] text-base",
            placeholderClassName,
          )}
        >
          {placeholder}
        </Text>
      )}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="" // hide native placeholder
        className={cn(
          "dark:bg-input/30 border-border dark:border-primary-foreground/50 font-PoppinsMedium bg-background text-foreground dark:text-primary-foreground flex h-12 w-full min-w-0 flex-row items-center rounded-[5px] border px-3 py-1 text-base leading-5 shadow-sm shadow-black/5 sm:h-9",
          props.editable === false &&
            cn(
              "opacity-50",
              Platform.select({
                web: "disabled:pointer-events-none disabled:cursor-not-allowed",
              }),
            ),
          Platform.select({
            web: cn(
              "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground outline-none transition-[color,box-shadow] md:text-sm",
              "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
            ),
            native:
              "placeholder:text-foregroundMuted dark:placeholder:text-primary-foreground/50",
          }),
          className,
        )}
        {...props}
      />
    </View>
  );
}

export { Input };
