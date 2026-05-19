import { ELECTRICITY_PROVIDERS } from "@/constants/data";
import { calculateRewardPoints, cn } from "@/lib/utils";
import { router } from "expo-router";
import { ArrowLeft, Check, ChevronDown, Zap } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React, { useState } from "react";
import {
  Image,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomButton from "../CustomButton";
import CustomInput from "../CustomInput";
import ElectricityProviderSheet, {
  ElectricityProvider,
} from "../ElectricitySheet";

const PRESET_AMOUNTS = [
  "1000",
  "2000",
  "3000",
  "4000",
  "5000",
  "10000",
  "15000",
  "20000",
];

const PowerService = () => {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [sheetVisible, setSheetVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] =
    useState<ElectricityProvider | null>(null);
  const [selectedVariation, setSelectedVariation] = useState("prepaid");
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [verifiedName, setVerifiedName] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState("");

  const rewardPoints = calculateRewardPoints(Number(amount));

  const handleProviderSelect = (provider: ElectricityProvider | null) => {
    setSelectedProvider(provider);
  };

  const handleAmountChange = (text: string) => {
    setAmount(text.replace(/[^0-9]/g, "") || "");
  };

  const handleSubmit = async () => {
    setIsVerifying(true);
    Keyboard.dismiss();
    try {
      const response = await fetch("/api/services/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: accountId,
          variation_id: selectedVariation,
          service_id: selectedProvider?.id ?? ELECTRICITY_PROVIDERS[0].id,
        }),
      });

      console.log(
        JSON.stringify({
          customer_id: accountId,
          variation_id: selectedVariation,
          service_id: selectedProvider?.id ?? ELECTRICITY_PROVIDERS[0].id,
        }),
      );

      const result = await response.json();

      if (!result.success) {
        setVerificationError(result.message || "Invalid meter number");
        // return;
      }

      // vtu.ng typically returns the account name in data.name or data.customer_name
      const name = result.data?.name ?? result.data?.customer_name ?? null;
      setVerifiedName(name);
      router.push({
        pathname: "/(root)/services/summary",
        params: {
          summaryData: JSON.stringify({
            service: "power",
            product: selectedProvider?.name ?? ELECTRICITY_PROVIDERS[0].name,
            customerId: accountId,
            variation: selectedVariation,
            amount,
            pointsToEarn: rewardPoints,
            pointsBalance: 200,
          }),
        },
      });
    } catch (err: any) {
      setVerificationError(err.message || "Invalid meter number");
      // return;
    } finally {
      setIsVerifying(false);
    }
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
              Buy Power
            </Text>
          </TouchableOpacity>
        </View>
        <View className="p-5 gap-4">
          <View>
            <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
              Select Provider
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              className="flex flex-row justify-between items-center bg-white dark:bg-background-dark p-4 rounded"
              onPress={() => setSheetVisible(true)}
            >
              <View className="flex flex-row gap-4 items-center">
                <View className="w-8 h-8 rounded-full">
                  <Image
                    source={{
                      uri:
                        selectedProvider?.image ??
                        ELECTRICITY_PROVIDERS[0].image,
                    }}
                    resizeMode="contain"
                    className="w-full h-full rounded-full"
                  />
                </View>
                <Text className="dark:text-primary-foreground capitalize font-PoppinsMedium text-sm">
                  {selectedProvider?.name ?? ELECTRICITY_PROVIDERS[0].name}
                </Text>
              </View>
              <ChevronDown color="#595F67" size={20} />
            </TouchableOpacity>
          </View>

          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                gap: 8,
                paddingBottom: 4,
                width: "100%",
              }}
            >
              {["prepaid", "postpaid"].map((variation) => {
                const isSelected = variation === selectedVariation;
                return (
                  <TouchableOpacity
                    key={variation}
                    activeOpacity={0.8}
                    onPress={() => setSelectedVariation(variation)}
                    className={cn(
                      "flex-1 rounded p-4 gap-1 border relative",
                      isSelected
                        ? "border-brand bg-brand/50 dark:bg-brand/20"
                        : "border-border dark:border-gray-700",
                    )}
                  >
                    <Text
                      className={cn(
                        "text-base text-center font-PoppinsSemiBold capitalize",
                        isSelected
                          ? "text-white"
                          : "text-gray-500 dark:text-primary-foregroundMuted",
                      )}
                    >
                      {variation}
                    </Text>
                    {isSelected && (
                      <View className="absolute bg-brand bottom-0 -right-[0.5px] px-1 rounded-tl rounded-br">
                        <Check size={15} color="white" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View className="relative gap-2">
            <CustomInput
              label="Meter or Account Number"
              placeholder="Enter meter number"
              value={accountId}
              onChangeText={(text) => setAccountId(text)}
              keyboardType="number-pad"
              maxLength={20}
              icon={Zap}
            />
            {verificationError && (
              <Text className="text-xs font-PoppinsMedium text-red-500 ml-1">
                {verificationError.trim()}
              </Text>
            )}
          </View>
          <CustomInput
            label="Amount"
            placeholder="Enter amount"
            value={amount}
            onChangeText={(text) => handleAmountChange(text)}
            keyboardType="number-pad"
            amountField
          />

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
            label={
              isVerifying
                ? "Processing..."
                : amount
                  ? `Pay ₦${Number(amount).toLocaleString()}`
                  : "Pay"
            }
            containerClassName="rounded bg-brand"
            textClassName="text-white"
            disabled={!accountId || !amount || isVerifying}
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>

      <ElectricityProviderSheet
        visible={sheetVisible}
        providers={ELECTRICITY_PROVIDERS}
        selectedId={selectedProvider?.id ?? ELECTRICITY_PROVIDERS[0].id}
        onSelect={handleProviderSelect}
        onClose={() => setSheetVisible(false)}
      />
    </SafeAreaView>
  );
};

export default PowerService;
