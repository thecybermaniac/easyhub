import { Button } from "@/components/ui/button";
import { Text as RText } from "@/components/ui/text";
import axios from "axios";
import { router } from "expo-router";
import { ArrowLeft, Phone } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PRESET_AMOUNTS = ["100", "200", "500", "1000"];

const VERIPHONE_API_KEY = process.env.EXPO_PUBLIC_VERIPHONE_API_KEY ?? "";

type CarrierInfo = {
  carrier: string;
  valid: boolean;
  line_type: string | null;
};

const getCarrierSlug = (carrier: string) => {
  const c = carrier.toLowerCase();
  if (c.includes("mtn")) return "mtn";
  if (c.includes("glo")) return "glo";
  if (c.includes("airtel")) return "airtel";
  if (c.includes("9mobile") || c.includes("etisalat")) return "etisalat";
  return null;
};

const getCarrierLogo = (carrier: string) => {
  const slug = getCarrierSlug(carrier);
  if (slug === "mtn") return require("@/assets/carriers/mtn.png");
  if (slug === "glo") return require("@/assets/carriers/glo.png");
  if (slug === "airtel") return require("@/assets/carriers/airtel.png");
  if (slug === "etisalat") return require("@/assets/carriers/etisalat.png");
  return null;
};

const Topup = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount, setAmount] = useState("0");
  const [carrierInfo, setCarrierInfo] = useState<CarrierInfo | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Validate phone via IPQualityScore when number reaches 11 digits
  useEffect(() => {
    if (phoneNumber.length !== 11) {
      setCarrierInfo(null);
      setValidationError(null);
      return;
    }

    const validate = async () => {
      setIsValidating(true);
      setValidationError(null);
      setCarrierInfo(null);

      try {
        const formattedPhone = phoneNumber.startsWith("0")
          ? `+234${phoneNumber.slice(1)}`
          : phoneNumber;

        const res = await axios.get("https://api.veriphone.io/v2/verify", {
          params: { phone: formattedPhone },
          headers: { Authorization: `Bearer ${VERIPHONE_API_KEY}` },
        });

        const data = res.data;

        console.log("Response: ", data);

        if (data.status !== "success" || !data.phone_valid) {
          setValidationError("Invalid or unrecognised phone number.");
          return;
        }

        setCarrierInfo({
          carrier: data.carrier ?? "Unknown",
          valid: data.phone_valid,
          line_type: data.phone_type ?? null,
        });
      } catch {
        setValidationError("Could not validate phone number. Try again.");
      } finally {
        setIsValidating(false);
      }
    };

    validate();
  }, [phoneNumber]);

  const handleAmountChange = (text: string) => {
    // Strip the ₦ prefix and any non-numeric characters
    const cleaned = text.replace(/[^0-9]/g, "");
    setAmount(cleaned || "");
  };

  const handleSubmit = async () => {
    if (phoneNumber.length !== 11) {
      alert("Enter a valid 11-digit phone number.");
      return;
    }
    if (!carrierInfo?.valid) {
      alert("Phone number validation failed.");
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) < 50) {
      alert("Enter a valid amount (min ₦50).");
      return;
    }

    // Do other stuff
  };

  const carrierLogo = carrierInfo ? getCarrierLogo(carrierInfo.carrier) : null;

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-brandDark border-b border-gray-100 dark:border-gray-800">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              className="flex flex-row gap-2 items-center"
            >
              <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
              <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
                Topup Airtime
              </Text>
            </TouchableOpacity>
          </View>

          <View className="px-5 pt-6 pb-10 gap-6">
            {/* ── Phone number ── */}
            <View className="gap-2">
              <Text className="text-sm font-PoppinsSemiBold text-gray-600 dark:text-gray-300">
                Phone Number
              </Text>

              <View
                className={`flex-row items-center border rounded-xl px-4 h-16 bg-gray-50 dark:bg-background-brandDark gap-3 ${
                  validationError
                    ? "border-red-400"
                    : carrierInfo
                      ? "border-indigo-500"
                      : "border-gray-200 dark:border-gray-700"
                }`}
              >
                {/* Leading icon: spinner → carrier logo → phone icon */}
                {isValidating ? (
                  <ActivityIndicator size="small" color="#6366f1" />
                ) : carrierLogo ? (
                  <Image
                    source={carrierLogo}
                    className="w-9 h-9"
                    resizeMode="contain"
                  />
                ) : (
                  <Phone size={20} color={isDarkMode ? "#9ca3af" : "#6b7280"} />
                )}

                <TextInput
                  placeholder="08012345678"
                  keyboardType="number-pad"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  maxLength={11}
                  placeholderTextColor={isDarkMode ? "#6b7280" : "#9ca3af"}
                  className="flex-1 text-base font-PoppinsSemiBold text-black dark:text-white"
                />

                {/* Carrier badge */}
                {carrierInfo && !isValidating && (
                  <View className="bg-indigo-100 dark:bg-indigo-900 px-2 py-1 rounded-full">
                    <Text className="text-xs font-PoppinsSemiBold text-indigo-600 dark:text-indigo-300">
                      {carrierInfo.carrier.split(" ")[0]}
                    </Text>
                  </View>
                )}
              </View>

              {validationError && (
                <Text className="text-xs font-PoppinsMedium text-red-500 ml-1">
                  {validationError}
                </Text>
              )}
              {carrierInfo && !validationError && (
                <Text className="text-xs font-PoppinsMedium text-green-600 dark:text-green-400 ml-1">
                  ✓ {carrierInfo.carrier}
                  {carrierInfo.line_type ? ` · ${carrierInfo.line_type}` : ""}
                </Text>
              )}
            </View>

            {/* ── Amount ── */}
            <View className="gap-2">
              <Text className="text-sm font-PoppinsSemiBold text-gray-600 dark:text-gray-300">
                Amount
              </Text>

              <TextInput
                value={`₦${amount}`}
                onChangeText={handleAmountChange}
                keyboardType="number-pad"
                className="border-2 border-indigo-500 rounded-xl h-16 text-2xl font-bold text-center text-black dark:text-white bg-gray-50 dark:bg-background-brandDark"
              />

              {/* Preset chips */}
              <View className="flex-row justify-between mt-2">
                {PRESET_AMOUNTS.map((amt) => (
                  <TouchableOpacity
                    key={amt}
                    activeOpacity={0.75}
                    onPress={() => setAmount(amt)}
                    className={`flex-1 mx-1 py-2 rounded-full items-center ${
                      amount === amt
                        ? "bg-indigo-600"
                        : "bg-indigo-50 dark:bg-indigo-950"
                    }`}
                  >
                    <Text
                      className={`text-sm font-PoppinsSemiBold ${
                        amount === amt
                          ? "text-white"
                          : "text-indigo-600 dark:text-indigo-300"
                      }`}
                    >
                      ₦{Number(amt).toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-PoppinsMedium text-gray-400 dark:text-gray-500 text-center mt-1">
                Minimum top-up amount is ₦50
              </Text>
            </View>

            {/* ── Summary card (shown once phone + amount are ready) ── */}
            {carrierInfo && Number(amount) >= 50 && (
              <View className="bg-indigo-50 dark:bg-indigo-950 rounded-2xl p-4 gap-2">
                <Text className="text-sm font-PoppinsSemiBold text-gray-700 dark:text-gray-200 mb-1">
                  Summary
                </Text>
                <View className="flex-row justify-between">
                  <Text className="text-sm font-PoppinsMedium text-gray-500 dark:text-gray-400">
                    Number
                  </Text>
                  <Text className="text-sm font-PoppinsSemiBold text-gray-800 dark:text-white">
                    {phoneNumber}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm font-PoppinsMedium text-gray-500 dark:text-gray-400">
                    Network
                  </Text>
                  <Text className="text-sm font-PoppinsSemiBold text-gray-800 dark:text-white">
                    {carrierInfo.carrier}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm font-PoppinsMedium text-gray-500 dark:text-gray-400">
                    Amount
                  </Text>
                  <Text className="text-sm font-PoppinsSemiBold text-indigo-600 dark:text-indigo-300">
                    ₦{Number(amount).toLocaleString()}.00
                  </Text>
                </View>
              </View>
            )}

            {/* ── Submit ── */}
            <Button size="lg" className="mt-4" disabled={!amount}>
              <RText className="uppercase font-PoppinsSemiBold">
                Topup Now
              </RText>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Topup;
