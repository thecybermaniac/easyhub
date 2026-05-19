import { ToastContext } from "@/constants/toast/ToastContext";
import usePhoneValidation from "@/hooks/usePhoneValidation";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { cn, getCarrierSlug } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import BottomSheet from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight } from "lucide-react-native";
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
import PhoneInputBlock from "../PhoneInputBlock";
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

const PRESET_AMOUNTS = [
  "50",
  "100",
  "200",
  "500",
  "1000",
  "1500",
  "2000",
  "5000",
];

const AirtimeService = () => {
  const { user, setUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation();
  const [amount, setAmount] = useState("");
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  const sheetRef = useRef<BottomSheet>(null);
  const rewardPoints = Math.ceil(Number(amount) / 100);
  const couponDiscount = selectedCoupon ? selectedCoupon.discount : 0;

  const openPurchaseSheet = () => {
    Keyboard.dismiss();

    if (phoneNumber.length !== 11)
      return showToast({
        type: "error",
        title: "Enter a valid 11-digit phone number.",
      });
    if (!carrierInfo?.valid)
      return showToast({
        type: "error",
        title: "Phone number validation failed.",
      });
    if (
      !amount ||
      isNaN(Number(amount)) ||
      Number(amount) < 50 ||
      Number(amount) > 50000
    )
      return showToast({
        type: "error",
        title: "Enter a valid amount (min ₦50) & (max ₦50,000).",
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
      const response = await fetch("/api/topup/airtime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          amount: Number(amount),
          network_id: getCarrierSlug(carrierInfo?.carrier ?? "") ?? "",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        showToast({
          type: "error",
          title: "Airtime purchase failed.",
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
          message:
            "Your airtime purchase was successfully processed. Jolly with our cheap airtime anytime.",
          service: "airtime",
          phoneNumber,
        },
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Airtime purchase failed",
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
              Purchase Airtime
            </Text>
          </TouchableOpacity>
        </View>
        <View className="p-5 gap-4">
          <TodoCard
            icon="card"
            title="₦100 Airtime Coupon"
            description="Enjoy more airtime, claim now."
            isDarkMode={isDarkMode}
            onPress={() => setCouponModalVisible(true)}
          />
          <PhoneInputBlock
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            carrierInfo={carrierInfo}
            isValidating={isValidating}
            validationError={validationError}
            isDarkMode={isDarkMode}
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
                Minimum top-up amount is ₦50 and max amount is ₦50,000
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
            disabled={
              !amount ||
              !carrierInfo ||
              Number(amount) < 50 ||
              Number(amount) > 50000 ||
              Number(user?.balance) < Number(amount)
            }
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
          product: "Airtime Top-up",
          customerId: phoneNumber,
          carrier: carrierInfo?.carrier ?? "Unknown",
          amount: Number(amount) - couponDiscount,
          pointsToEarn: rewardPoints,
          service: "airtime",
        }}
        onConfirm={handleConfirmPayment}
      />
    </SafeAreaView>
  );
};

export default AirtimeService;
