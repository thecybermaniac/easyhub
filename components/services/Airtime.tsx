import usePhoneValidation from "@/hooks/usePhoneValidation";
import { calculateRewardPoints } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react-native";
import React, { useMemo, useState } from "react";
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
import Naira from "../Naira";
import PhoneInputBlock from "../PhoneInputBlock";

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
  } = usePhoneValidation(user?.settings?.pref_airtime);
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

  const formattedBalance = useMemo(() => {
    const balance = parseFloat(user?.balance ?? "0");
    return balance.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [user?.balance]);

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
            pointsBalance: user?.points ?? 0,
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
        <View className="flex flex-row items-center p-4">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex-row bg-background-dark-100 p-2 rounded-full"
          >
            <ChevronLeft color="white" size={18} strokeWidth={3} />
          </TouchableOpacity>
          <Text className="font-PoppinsMedium text-foreground-dark text-base text-center flex-1">
            Purchase Airtime
          </Text>
        </View>
        <View className="p-4 gap-6 mt-4">
          <View>
            <Text className="text-foreground-muted-dark font-PoppinsMedium text-xs mb-1">
              From Account
            </Text>
            <View className="bg-background-dark-100 rounded p-4">
              <View className="flex flex-row items-end justify-between">
                <View>
                  <Text className="text-foreground-dark font-PoppinsMedium text-sm">
                    {user?.name ?? user?.email}
                  </Text>
                  <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5">
                    Current Balance
                  </Text>
                </View>
                <Text className="text-foreground-dark font-PoppinsSemiBold text-lg">
                  <Naira />
                  {formattedBalance}
                </Text>
              </View>
            </View>
          </View>

          <View className="bg-background-dark-100 rounded p-4">
            <PhoneInputBlock
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              carrierInfo={carrierInfo}
              isValidating={isValidating}
              validationError={validationError}
            />
            {!user?.settings?.pref_airtime && (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push(`/settings?id=services`)}
                className="bg-background-dark p-2 rounded flex-row items-center justify-between mt-2"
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
          </View>

          <View className="bg-background-dark-100 rounded p-4">
            <CustomInput
              label="Amount"
              placeholder="Enter purchase amount"
              value={amount}
              onChangeText={(text) => handleAmountChange(text)}
              keyboardType="number-pad"
              amountField
            />

            <View className="flex-row items-center gap-1 mt-2">
              <Ionicons name="information-circle" size={14} color="#9ca3af" />
              <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                Airtime amount starts from ₦100 and ends at ₦50,000
              </Text>
            </View>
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
