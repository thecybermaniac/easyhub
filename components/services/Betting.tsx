import { bettingPlatforms } from "@/constants/data";
import { ToastContext } from "@/context/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import BottomSheet from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight, User } from "lucide-react-native";
import React, { useContext, useRef, useState } from "react";
import {
    Keyboard,
    ScrollView,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppBottomSheet from "../AppBottomSheet";
import CouponModal, { Coupon } from "../CouponModal";
import CustomButton from "../CustomButton";
import CustomInput from "../CustomInput";
import TodoCard from "../TodoCard";

const AVAILABLE_COUPONS: Coupon[] = [
  {
    id: "coupon_1",
    title: "₦100 Airtime Coupon",
    description: "Get ₦100 off your next airtime top-up.",
    discount: 100,
    badge: "₦100 off",
    expiry: "Expires Dec 31, 2025",
  },
  {
    id: "coupon_2",
    title: "New User Bonus",
    description: "First-time top-up discount for new users.",
    discount: 50,
    badge: "₦50 off",
    expiry: "Expires Jan 15, 2026",
  },
];

const PRESET_AMOUNTS = ["1000", "1500", "2000", "5000"];

const BettingService = () => {
  const { user, setUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [accountId, setAccountId] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [amount, setAmount] = useState("");

  const sheetRef = useRef<BottomSheet>(null);
  const rewardPoints = Math.ceil(Number(amount) / 100);
  const couponDiscount = selectedCoupon ? selectedCoupon.discount : 0;

  const openPurchaseSheet = () => {
    Keyboard.dismiss();

    if (
      !amount ||
      isNaN(Number(amount)) ||
      Number(amount) < 50 ||
      Number(amount) > 50000
    )
      return showToast({
        type: "error",
        title: "Enter a valid amount between ₦50 to ₦100,000.",
      });

    if (Number(user?.balance) < Number(amount))
      return showToast({
        type: "error",
        title: "Insufficient balance. Fund your account to continue",
      });

    if (Number(selectedCoupon?.discount) > Number(amount))
      return showToast({
        type: "warning",
        title: "Coupon Misuse",
        description:
          "You can only apply a coupon to an equal or greater purchase amount.",
      });

    sheetRef.current?.expand();
  };

  const handleConfirmPayment = async (pin: string) => {
    try {
      // ── Step 1: Purchase airtime via API route ─────────────────
      const response = await fetch("/api/services/betting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: accountId,
          service_id: selectedPlatform,
          amount: Number(amount),
        }),
      });

      const result = await response.json();

      if (!result.success) {
        showToast({
          type: "error",
          title: "Betting payment failed.",
          description:
            result.message ?? "Something went wrong. Please try again.",
          duration: 6000,
        });
        return;
      }

      const currentBalance = parseFloat(user?.balance ?? "0");
      const newBalance = currentBalance - Number(amount);

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user!.$id,
        data: { balance: newBalance.toString() },
      });

      // ── Step 3: Update local store & navigate ──────────────────
      setUser((prev) =>
        prev ? { ...prev, balance: newBalance.toString() } : prev,
      );
      router.replace({
        pathname: "/(root)/services/status",
        params: {
          status: "success",
          amount,
          message: `Your ${selectedPlatform} betting payment was successfully processed. Jolly with our cheap airtime anytime.`,
          service: "betting",
        },
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Betting payment failed",
        description: err.message ?? "Something went wrong. Please try again.",
        duration: 6000,
      });
    }
  };

  const handleAmountChange = (text: string) => {
    setAmount(text.replace(/[^0-9]/g, "") || "");
  };

  const handleCouponSelect = (coupon: Coupon | null) => {
    setSelectedCoupon(coupon);
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
              Sports Betting
            </Text>
          </TouchableOpacity>
        </View>
        <View className="p-5 gap-4">
          <TodoCard
            icon="card"
            title="₦100 Betting Coupon"
            description="Enjoy more betting, claim now."
            isDarkMode={isDarkMode}
            onPress={() => setCouponModalVisible(true)}
          />
          <CustomInput
            label="Account ID"
            placeholder="Enter betting account ID"
            value={accountId}
            onChangeText={(text) => setAccountId(text)}
            keyboardType="number-pad"
            maxLength={15}
            icon={User}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            className="flex flex-row justify-between items-center p-2 bg-white dark:bg-background-dark rounded mt-2"
            onPress={() => setCouponModalVisible(true)}
          >
            <View className="flex-row items-center gap-1">
              <Text className="dark:text-primary-foregroundMuted capitalize font-PoppinsMedium text-xs">
                Apply Coupons
              </Text>
              {/* Show selected coupon name inline if one is applied */}
              {selectedCoupon && (
                <View className="bg-brand/10 px-2 py-0.5 rounded-full">
                  <Text
                    numberOfLines={1}
                    className="text-brand font-RobotoBold text-xs"
                    style={{ includeFontPadding: false }} // ← key fix
                  >
                    {selectedCoupon.badge}
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-row items-center gap-2">
              <Text className="text-primary dark:text-primary-foreground font-PoppinsSemiBold text-xs">
                {AVAILABLE_COUPONS.length}
              </Text>
              <ChevronRight color="#595F67" size={15} />
            </View>
          </TouchableOpacity>

          <View>
            <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
              Supported Platforms
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
            >
              {bettingPlatforms.map((platform) => {
                const isSelected = platform === selectedPlatform;
                return (
                  <TouchableOpacity
                    key={platform}
                    activeOpacity={0.8}
                    onPress={() => setSelectedPlatform(platform)}
                    className={cn(
                      "w-[140px] rounded p-4 gap-1 border relative",
                      isSelected
                        ? "border-brand bg-brand/50 dark:bg-brand/20"
                        : "border-border dark:border-gray-700",
                    )}
                  >
                    <Text
                      className={cn(
                        "text-base text-center font-PoppinsBold capitalize",
                        isSelected
                          ? "text-white"
                          : "text-gray-500 dark:text-primary-foregroundMuted",
                      )}
                    >
                      {platform}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View className="gap-2">
            <CustomInput
              label="Amount"
              placeholder="0.00"
              value={amount}
              onChangeText={(text) => handleAmountChange(text)}
              keyboardType="number-pad"
              amountField
            />

            {Number(user?.balance) >= Number(amount) && !selectedCoupon ? (
              <Text className="text-xs font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                Minimum amount is ₦100 and max amount is ₦100,000
              </Text>
            ) : selectedCoupon ? (
              <Text className="text-xs font-PoppinsMedium text-brand">
                ₦{selectedCoupon.discount} discount applied
              </Text>
            ) : (
              <Text className="text-xs font-PoppinsMedium text-red-500">
                Insufficent Balance. Fund your account to continue
              </Text>
            )}
          </View>

          <View className="flex-row flex-wrap justify-between gap-2 mt-2">
            {PRESET_AMOUNTS.map((amt) => (
              <TouchableOpacity
                key={amt}
                activeOpacity={0.75}
                onPress={() => setAmount(amt)}
                className={`py-2 w-20 rounded-full items-center border ${
                  amount === amt
                    ? "bg-brand/50 dark:bg-brand/20 border-brand"
                    : "border-border dark:border-gray-700"
                }`}
              >
                <Text
                  className={cn(
                    "text-sm font-RobotoBold",
                    amount === amt
                      ? "text-white"
                      : isDarkMode
                        ? "text-gray-500"
                        : "text-foregroundMuted",
                  )}
                >
                  ₦{Number(amt).toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <CustomButton
            label={`Pay ₦${(Number(amount) - couponDiscount).toLocaleString()}`}
            containerClassName="bg-brand rounded"
            textClassName="text-white"
            disabled={!amount || !accountId || !selectedPlatform}
            onPress={openPurchaseSheet}
          />
        </View>
      </ScrollView>

      {/* Coupon selection modal */}
      <CouponModal
        visible={couponModalVisible}
        coupons={AVAILABLE_COUPONS}
        selectedId={selectedCoupon?.id ?? null}
        onSelect={handleCouponSelect}
        onClose={() => setCouponModalVisible(false)}
      />

      <AppBottomSheet
        ref={sheetRef}
        summary={{
          product: "Sports Betting",
          customerId: accountId,
          platform: selectedPlatform,
          amount: Number(amount) - couponDiscount,
          pointsToEarn: rewardPoints,
        }}
        onConfirm={handleConfirmPayment}
      />
    </SafeAreaView>
  );
};

export default BettingService;
