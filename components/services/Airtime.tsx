import usePhoneValidation from "@/hooks/usePhoneValidation";
import { calculateRewardPoints, cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight, Plus } from "lucide-react-native";
import React, { useState } from "react";
import {
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../CustomButton";
import CustomInput from "../CustomInput";
import PhoneInputBlock from "../PhoneInputBlock";
import TodoCard from "../TodoCard";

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
  const { user } = useUserStore();
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation(user?.pref_airtime);
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const rewardPoints = calculateRewardPoints(Number(amount));
  const isDisabled =
    !amount ||
    !carrierInfo ||
    Number(user?.balance ?? 0) < Number(amount) ||
    Number(amount) < 100 ||
    Number(amount) > 50000 ||
    isLoading;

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
    <SafeAreaView className="bg-background-dark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-background-dark-100">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color="white" size={20} />
            <Text className="font-PoppinsMedium text-foreground-dark text-base">
              Purchase Airtime
            </Text>
          </TouchableOpacity>
        </View>
        <View className="p-5 gap-4">
          <TodoCard
            icon="ticket"
            title="₦100 Airtime Coupon"
            description="Enjoy more airtime, claim now."
            buttonLabel="claim"
            onPress={() => {}}
          />
          <PhoneInputBlock
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            carrierInfo={carrierInfo}
            isValidating={isValidating}
            validationError={validationError}
          />
          {!user?.pref_airtime && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(`/settings?id=services`)}
              className="bg-background-dark-100 p-2 rounded flex-row items-center justify-between -mt-2 mb-1"
            >
              <View className="flex-row items-center gap-1">
                <Plus size={12} color="#9ca3af" />
                <Text className="text-foreground-dark text-xs font-PoppinsRegular">
                  Set Primary Number
                </Text>
              </View>
              <ChevronRight size={12} color="#9ca3af" />
            </TouchableOpacity>
          )}

          <View className="gap-2">
            <CustomInput
              label="Amount"
              placeholder="Enter purchase amount"
              value={amount}
              onChangeText={(text) => handleAmountChange(text)}
              keyboardType="number-pad"
              amountField
            />

            <View className="flex-row items-center gap-1">
              <Ionicons name="information-circle" size={14} color="#9ca3af" />
              <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                Airtime amount starts from ₦100 and ends at ₦50,000
              </Text>
            </View>
          </View>

          <View className="flex-row flex-wrap justify-between gap-2 mt-2 mb-4">
            {PRESET_AMOUNTS.map((amt) => (
              <TouchableOpacity
                key={amt}
                activeOpacity={0.75}
                onPress={() => setAmount(amt)}
                className={`py-2 w-20 rounded-full items-center border ${
                  amount === amt ? "bg-brand/20 border-brand" : "border-border"
                }`}
              >
                <Text
                  className={cn(
                    "text-xs font-RobotoMedium",
                    amount === amt
                      ? "text-white"
                      : "text-foreground-muted-dark",
                  )}
                >
                  ₦{Number(amt).toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <CustomButton
            label={isLoading ? "Processing..." : "Purchase"}
            disabled={isDisabled}
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AirtimeService;
