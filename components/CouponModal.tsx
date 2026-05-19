import { cn } from "@/lib/utils";
import { CheckCircle2, Tag, X } from "lucide-react-native";
import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Coupon {
  id: string;
  title: string;
  description: string;
  discount: number;
  /** e.g. "₦50 off", "10% off" — display label shown on the badge */
  badge: string;
  /** Optional expiry string e.g. "Expires Dec 31" */
  expiry?: string;
  service?: "airtime" | "data" | "tv" | "power";
}

interface CouponModalProps {
  visible: boolean;
  coupons: Coupon[];
  selectedId: string | null;
  onSelect: (coupon: Coupon | null) => void;
  onClose: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ─── Component ────────────────────────────────────────────────────────────────

const CouponModal: React.FC<CouponModalProps> = ({
  visible,
  coupons,
  selectedId,
  onSelect,
  onClose,
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Slide-up animation
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset position before animating in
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

  const handleSelect = (coupon: Coupon) => {
    // Tapping an already-selected coupon deselects it
    if (selectedId === coupon.id) {
      onSelect(null);
    } else {
      onSelect(coupon);
    }
  };

  const handleApply = () => {
    onClose();
  };

  const renderCoupon = useCallback(
    ({ item }: { item: Coupon }) => {
      const isSelected = selectedId === item.id;
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSelect(item)}
          className={cn(
            "flex-row items-center gap-4 p-4 rounded-2xl border mb-3",
            isSelected
              ? "border-brand bg-brand/5 dark:bg-brand/10"
              : "border-border dark:border-gray-700 bg-white dark:bg-background-dark",
          )}
        >
          {/* Icon badge */}
          <View
            className={cn(
              "w-12 h-12 rounded-xl items-center justify-center",
              isSelected
                ? "bg-brand/10 dark:bg-brand/15"
                : "bg-gray-100 dark:bg-gray-800",
            )}
          >
            <Tag
              size={20}
              color={isSelected ? "#065f46" : isDark ? "#9CA3AF" : "#6B7280"}
            />
          </View>

          {/* Info */}
          <View className="flex-1 gap-0.5">
            <View className="flex-row items-center gap-2">
              <Text
                className={cn(
                  "text-sm font-PoppinsSemiBold",
                  isSelected
                    ? "text-brand"
                    : "text-foreground dark:text-primary-foreground",
                )}
              >
                {item.title}
              </Text>
            </View>
            <Text className="text-xs font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
              {item.description}
            </Text>
            {item.expiry && (
              <Text className="text-xs font-PoppinsRegular text-gray-400 dark:text-gray-500 mt-0.5">
                {item.expiry}
              </Text>
            )}
          </View>

          {/* Selected indicator */}
          {isSelected ? (
            <CheckCircle2 size={22} color="#065f46" />
          ) : (
            <View className="w-[22px] h-[22px] rounded-full border-2 border-border dark:border-gray-600" />
          )}
        </TouchableOpacity>
      );
    },
    [selectedId, isDark], // re-runs only when selection or theme changes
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
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white dark:bg-background-dark px-5 pt-4 pb-8"
      >
        {/* Handle */}
        <View className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-600 self-center mb-4" />

        {/* Header */}
        <View className="flex-row justify-between items-center mb-5">
          <View>
            <Text className="text-[17px] font-PoppinsSemiBold text-foreground dark:text-primary-foreground">
              Apply Coupon
            </Text>
            <Text className="text-[12px] font-PoppinsRegular text-foregroundMuted dark:text-primary-foregroundMuted mt-0.5">
              {coupons.length} coupon{coupons.length !== 1 ? "s" : ""} available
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

        {/* Coupon list */}
        <FlatList
          data={coupons}
          keyExtractor={(item) => item.id}
          renderItem={renderCoupon}
          scrollEnabled={coupons.length > 3}
          style={{ maxHeight: SCREEN_HEIGHT * 0.45 }}
          showsVerticalScrollIndicator={false}
        />

        {/* Apply button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleApply}
          className={cn(
            "mt-4 rounded-xl py-[14px] items-center justify-center",
            selectedId ? "bg-brand" : "bg-gray-200 dark:bg-gray-700",
          )}
        >
          <Text
            className={cn(
              "text-[15px] font-PoppinsSemiBold",
              selectedId
                ? "text-white"
                : "text-foregroundMuted dark:text-primary-foregroundMuted",
            )}
          >
            {selectedId ? "Apply Coupon" : "Continue Without Coupon"}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

export default CouponModal;
