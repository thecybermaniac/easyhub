import { cn } from "@/lib/utils";
import { CheckCircle2, X, Zap } from "lucide-react-native";
import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ElectricityProvider {
  id: string;
  name: string;
  /** URI for the provider logo/image */
  image?: string;
}

interface ElectricityProviderSheetProps {
  visible: boolean;
  providers: ElectricityProvider[];
  selectedId: string | null;
  onSelect: (provider: ElectricityProvider | null) => void;
  onClose: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ─── Component ────────────────────────────────────────────────────────────────

const ElectricityProviderSheet: React.FC<ElectricityProviderSheetProps> = ({
  visible,
  providers,
  selectedId,
  onSelect,
  onClose,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(SCREEN_HEIGHT);
      fadeAnim.setValue(0);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          damping: 20,
          stiffness: 160,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleSelect = (provider: ElectricityProvider) => {
    if (selectedId === provider.id) {
      onSelect(null);
    } else {
      onSelect(provider);
    }
    onClose();
  };

  const renderProvider = useCallback(
    ({ item }: { item: ElectricityProvider }) => {
      const isSelected = selectedId === item.id;

      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSelect(item)}
          className="flex-row items-center px-4 py-2 gap-4 mb-3 border-b dark:border-primary-foregroundMuted/5"
        >
          {/* Provider logo */}
          <View className="w-8 h-8 rounded-full items-center justify-center overflow-hidden">
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                className="w-full h-full"
                resizeMode="contain"
              />
            ) : (
              <Zap
                size={20}
                color={isSelected ? "#065f46" : isDark ? "#9CA3AF" : "#6B7280"}
              />
            )}
          </View>

          {/* Info */}
          <View className="flex-1 gap-0.5">
            <Text
              className={cn(
                "text-sm font-PoppinsSemiBold",
                isSelected
                  ? "text-brand"
                  : "text-foreground dark:text-primary-foreground",
              )}
            >
              {item.name}
            </Text>
          </View>

          {/* Selection indicator */}
          {isSelected ? (
            <CheckCircle2 size={22} color="#065f46" />
          ) : (
            <View className="w-[22px] h-[22px] rounded-full border-2 border-border dark:border-gray-600" />
          )}
        </TouchableOpacity>
      );
    },
    [selectedId, isDark],
  );

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <Animated.View
        style={{ opacity: fadeAnim }}
        className="absolute inset-0 bg-black/60"
      >
        <Pressable className="flex-1" onPress={onClose} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View
        style={{ transform: [{ translateY: slideAnim }] }}
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white dark:bg-background-dark pt-4 pb-8"
      >
        {/* Drag handle */}
        <View className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600 self-center mb-4" />

        {/* Header */}
        <View className="flex-row justify-between items-center px-4 border-b py-2 mb-2 dark:border-primary-foregroundMuted/5">
          <View>
            <Text className="text-[17px] font-PoppinsSemiBold text-foreground dark:text-primary-foreground">
              Select Provider
            </Text>
            <Text className="text-[12px] font-PoppinsRegular text-foregroundMuted dark:text-primary-foregroundMuted">
              {providers.length} electricity distributor
              {providers.length !== 1 ? "s" : ""} available
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.7}
            className="w-8 h-8 rounded-full items-center justify-center bg-gray-100 dark:bg-gray-800"
          >
            <X size={16} color={isDark ? "#9CA3AF" : "#6B7280"} />
          </TouchableOpacity>
        </View>

        {/* Provider list */}
        <FlatList
          data={providers}
          keyExtractor={(item) => item.id}
          renderItem={renderProvider}
          scrollEnabled={providers.length > 4}
          style={{ maxHeight: SCREEN_HEIGHT * 0.5 }}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </Modal>
  );
};

export default ElectricityProviderSheet;
