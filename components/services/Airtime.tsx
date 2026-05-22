import { ToastContext } from "@/constants/toast/ToastContext";
import usePhoneValidation from "@/hooks/usePhoneValidation";
import { calculateRewardPoints, cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { useContext, useState } from "react";
import {
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Coupon } from "../CouponModal";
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
  const [isLoading, setIsLoading] = useState(false);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const rewardPoints = calculateRewardPoints(Number(amount));

  const handleSubmit = () => {
    Keyboard.dismiss();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      router.push({
        pathname: "/(root)/services/summary",
        params: {
          summaryData: JSON.stringify({
            service: "airtime",
            product: "Airtime Top-up",
            customerId: phoneNumber,
            amount,
            platform: carrierInfo?.carrier,
            pointsToEarn: rewardPoints,
            pointsBalance: 200,
          }),
        },
      });
    }, 2000);
  };

  const handleAmountChange = (text: string) => {
    setAmount(text.replace(/[^0-9]/g, "") || "");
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
            onPress={() => {}}
          />
          <PhoneInputBlock
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            carrierInfo={carrierInfo}
            isValidating={isValidating}
            validationError={validationError}
            isDarkMode={isDarkMode}
          />

          <View className="gap-2">
            <CustomInput
              label="Amount"
              placeholder="0.00"
              value={amount}
              onChangeText={(text) => handleAmountChange(text)}
              keyboardType="number-pad"
              amountField
            />

            <Text className="text-xs font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
              Minimum top-up amount is ₦50 and max amount is ₦50,000
            </Text>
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
                    "text-sm font-RobotoMedium",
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
            label={
              isLoading
                ? "Processing..."
                : amount
                  ? `Pay ₦${Number(amount).toLocaleString()}`
                  : "Pay"
            }
            containerClassName="bg-brand rounded"
            textClassName="text-white"
            disabled={
              !amount ||
              isLoading ||
              !carrierInfo ||
              Number(amount) < 50 ||
              Number(amount) > 50000 ||
              Number(user?.balance) < Number(amount)
            }
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AirtimeService;
