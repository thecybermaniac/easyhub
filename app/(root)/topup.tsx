import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text as RText } from "@/components/ui/text";
import { appwriteConfig, db } from "@/lib/appwrite/config"; // your existing Appwrite client
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import axios from "axios";
import { router } from "expo-router";
import { ArrowLeft, Phone, RefreshCw, Wifi } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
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

// ─── Constants ────────────────────────────────────────────────────────────────
const PRESET_AMOUNTS = ["100", "200", "500", "1000"];
const VERIPHONE_API_KEY = process.env.EXPO_PUBLIC_VERIPHONE_API_KEY ?? "";
const VTU_DATA_URL = "https://vtu.ng/wp-json/api/v2/variations/data";

// ─── Types ────────────────────────────────────────────────────────────────────
type CarrierInfo = {
  carrier: string;
  valid: boolean;
  line_type: string | null;
};

type VtuVariation = {
  variation_id: number;
  service_name: string;
  service_id: string;
  data_plan: string;
  price: string;
  availability: string;
};

// ─── Carrier helpers ──────────────────────────────────────────────────────────
const getCarrierSlug = (carrier: string): string | null => {
  const c = carrier.toLowerCase();
  if (c.includes("mtn")) return "mtn";
  if (c.includes("glo")) return "glo";
  if (c.includes("airtel")) return "airtel";
  if (c.includes("9mobile") || c.includes("etisalat")) return "9mobile";
  return null;
};

const getCarrierLogo = (carrier: string) => {
  const slug = getCarrierSlug(carrier);
  if (slug === "mtn") return require("@/assets/carriers/mtn.png");
  if (slug === "glo") return require("@/assets/carriers/glo.png");
  if (slug === "airtel") return require("@/assets/carriers/airtel.png");
  if (slug === "9mobile") return require("@/assets/carriers/etisalat.png");
  return null;
};

// ─── Shared: phone validation hook ───────────────────────────────────────────
const usePhoneValidation = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [carrierInfo, setCarrierInfo] = useState<CarrierInfo | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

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

  return {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  };
};

// ─── Shared: PhoneInputBlock ──────────────────────────────────────────────────
type PhoneInputProps = {
  phoneNumber: string;
  setPhoneNumber: (v: string) => void;
  carrierInfo: CarrierInfo | null;
  isValidating: boolean;
  validationError: string | null;
  isDarkMode: boolean;
};

const PhoneInputBlock = ({
  phoneNumber,
  setPhoneNumber,
  carrierInfo,
  isValidating,
  validationError,
  isDarkMode,
}: PhoneInputProps) => {
  const carrierLogo = carrierInfo ? getCarrierLogo(carrierInfo.carrier) : null;

  return (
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
  );
};

// ─── Airtime tab ──────────────────────────────────────────────────────────────
const AirtimeTab = () => {
  const { user } = useUser();
  const { user: dbUser, setUser } = useUserStore();
  const isDarkMode = useColorScheme() === "dark";
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation();

  const [amount, setAmount] = useState("0");
  const [isLoading, setIsLoading] = useState(false);

  const handleAmountChange = (text: string) => {
    setAmount(text.replace(/[^0-9]/g, "") || "");
  };

  const handleSubmit = async () => {
    if (phoneNumber.length !== 11)
      return alert("Enter a valid 11-digit phone number.");
    if (!carrierInfo?.valid) return alert("Phone number validation failed.");
    if (!amount || isNaN(Number(amount)) || Number(amount) < 50)
      return alert("Enter a valid amount (min ₦50).");

    setIsLoading(true);
    try {
      // ── Step 1: Purchase airtime via API route ─────────────────
      const response = await fetch("/api/topup/airtime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          amount: Number(amount),
          network_id: getCarrierSlug(carrierInfo.carrier) ?? "mtn",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        alert(result.message ?? "Airtime purchase failed.");
        return;
      }

      // ── Step 2: Deduct balance client-side ─────────────────────
      const currentBalance = parseFloat(dbUser?.balance ?? "0");
      const newBalance = currentBalance - Number(amount);

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user!.id,
        data: { balance: newBalance.toString() },
      });

      // ── Step 3: Update local store & navigate ──────────────────
      setUser({ ...dbUser!, balance: newBalance.toString() });
      console.log("[airtime] Done. New balance:", newBalance);
      router.push("/(root)/(tabs)");
    } catch (err: any) {
      alert("Something went wrong. Please try again.");
      console.error("[airtime] Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="px-5 pt-6 pb-10 gap-6">
      <PhoneInputBlock
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        carrierInfo={carrierInfo}
        isValidating={isValidating}
        validationError={validationError}
        isDarkMode={isDarkMode}
      />

      {/* Amount input */}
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

      {/* Summary */}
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

      <Button
        size="lg"
        className="mt-4"
        disabled={!amount || !carrierInfo || isLoading}
        onPress={handleSubmit}
      >
        <RText className="uppercase font-PoppinsSemiBold">
          {isLoading ? "Processing..." : "Topup Now"}
        </RText>
      </Button>
    </View>
  );
};

// ─── Data tab ─────────────────────────────────────────────────────────────────
const DataTab = () => {
  const { user } = useUser();
  const { user: dbUser, setUser } = useUserStore();
  const isDarkMode = useColorScheme() === "dark";
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation();

  const [plans, setPlans] = useState<VtuVariation[]>([]);
  const [isFetchingPlans, setIsFetchingPlans] = useState(false);
  const [plansError, setPlansError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<VtuVariation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const carrierSlug = carrierInfo ? getCarrierSlug(carrierInfo.carrier) : null;

  const fetchPlans = useCallback(async (serviceId: string) => {
    setIsFetchingPlans(true);
    setPlansError(null);
    setPlans([]);
    setSelectedPlan(null);
    try {
      const res = await axios.get<{ code: string; data: VtuVariation[] }>(
        VTU_DATA_URL,
        { params: { service_id: serviceId } },
      );
      if (res.data.code !== "success")
        throw new Error("Non-success response from vtu.ng");
      const available = res.data.data.filter(
        (v) => v.availability.toLowerCase() === "available",
      );
      setPlans(available);
      if (available.length === 0)
        setPlansError("No plans are currently available for this network.");
    } catch {
      setPlansError("Could not load data plans. Tap to retry.");
    } finally {
      setIsFetchingPlans(false);
    }
  }, []);

  useEffect(() => {
    if (carrierSlug) {
      fetchPlans(carrierSlug);
    } else {
      setPlans([]);
      setSelectedPlan(null);
      setPlansError(null);
    }
  }, [carrierSlug, fetchPlans]);

  const handleSubmit = async () => {
    if (phoneNumber.length !== 11 || !carrierInfo?.valid)
      return alert("Enter a valid phone number.");
    if (!selectedPlan) return alert("Please select a data plan.");

    setIsLoading(true);
    try {
      // ── Step 1: Purchase data via API route ────────────────────
      const response = await fetch("/api/topup/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          variation_id: selectedPlan.variation_id,
          plan_name: selectedPlan.data_plan,
          network_id: carrierSlug ?? "mtn",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        alert(result.message ?? "Data purchase failed.");
        return;
      }

      // ── Step 2: Deduct balance client-side ─────────────────────
      const purchaseAmount = Number(selectedPlan.price);
      const currentBalance = parseFloat(dbUser?.balance ?? "0");
      const newBalance = currentBalance - purchaseAmount;

      await db.updateRow({
        databaseId: appwriteConfig.dbId,
        tableId: "users",
        rowId: user!.id,
        data: { balance: newBalance.toString() },
      });

      // ── Step 3: Update local store & navigate ──────────────────
      setUser({ ...dbUser!, balance: newBalance.toString() });
      console.log("[data] Done. New balance:", newBalance);
      router.push("/(root)/(tabs)");
    } catch (err: any) {
      alert("Something went wrong. Please try again.");
      console.error("[data] Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="px-5 pt-6 pb-10 gap-6">
      <PhoneInputBlock
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        carrierInfo={carrierInfo}
        isValidating={isValidating}
        validationError={validationError}
        isDarkMode={isDarkMode}
      />

      {/* Plans section */}
      {carrierInfo && (
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-PoppinsSemiBold text-gray-600 dark:text-gray-300">
              Available Plans
            </Text>
            {!isFetchingPlans && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => carrierSlug && fetchPlans(carrierSlug)}
                className="flex-row items-center gap-1 px-2 py-1"
              >
                <RefreshCw
                  size={13}
                  color={isDarkMode ? "#818cf8" : "#6366f1"}
                />
                <Text className="text-xs font-PoppinsMedium text-indigo-500 dark:text-indigo-400">
                  Refresh
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {isFetchingPlans && (
            <View className="items-center py-10 gap-3">
              <ActivityIndicator size="large" color="#6366f1" />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-500">
                Loading {carrierInfo.carrier.split(" ")[0]} plans…
              </Text>
            </View>
          )}

          {plansError && !isFetchingPlans && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => carrierSlug && fetchPlans(carrierSlug)}
              className="items-center py-8 gap-2 border border-dashed border-red-300 dark:border-red-800 rounded-2xl"
            >
              <Wifi size={32} color={isDarkMode ? "#7f1d1d" : "#fca5a5"} />
              <Text className="text-sm font-PoppinsMedium text-red-400 text-center px-4">
                {plansError}
              </Text>
              <Text className="text-xs font-PoppinsSemiBold text-indigo-500 dark:text-indigo-400">
                Tap to retry
              </Text>
            </TouchableOpacity>
          )}

          {!isFetchingPlans && plans.length > 0 && (
            <View className="flex-row flex-wrap gap-3">
              {plans.map((plan) => {
                const isSelected =
                  selectedPlan?.variation_id === plan.variation_id;
                return (
                  <TouchableOpacity
                    key={plan.variation_id}
                    activeOpacity={0.8}
                    onPress={() => setSelectedPlan(isSelected ? null : plan)}
                    className={`w-[47%] rounded-2xl p-4 border-2 ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-600"
                        : "bg-gray-50 dark:bg-background-brandDark border-gray-100 dark:border-gray-700"
                    }`}
                  >
                    <View className="flex-row items-center gap-1.5 mb-2">
                      <Wifi
                        size={14}
                        color={
                          isSelected
                            ? "#fff"
                            : isDarkMode
                              ? "#818cf8"
                              : "#6366f1"
                        }
                      />
                      <Text
                        numberOfLines={2}
                        className={`text-sm font-PoppinsBold flex-1 leading-tight ${
                          isSelected
                            ? "text-white"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {plan.data_plan}
                      </Text>
                    </View>
                    <Text
                      className={`text-base font-PoppinsBold mt-auto ${
                        isSelected
                          ? "text-white"
                          : "text-indigo-600 dark:text-indigo-400"
                      }`}
                    >
                      ₦{Number(plan.price).toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      )}

      {!carrierInfo && !isValidating && phoneNumber.length < 11 && (
        <View className="items-center justify-center py-10 gap-2">
          <Wifi size={44} color={isDarkMode ? "#374151" : "#e5e7eb"} />
          <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-600 text-center">
            Enter your phone number above{"\n"}to load available data plans
          </Text>
        </View>
      )}

      {/* Summary card */}
      {selectedPlan && carrierInfo && (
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
          <View className="flex-row justify-between gap-4">
            <Text className="text-sm font-PoppinsMedium text-gray-500 dark:text-gray-400">
              Plan
            </Text>
            <Text
              numberOfLines={2}
              className="text-sm font-PoppinsSemiBold text-gray-800 dark:text-white flex-1 text-right"
            >
              {selectedPlan.data_plan}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm font-PoppinsMedium text-gray-500 dark:text-gray-400">
              Amount
            </Text>
            <Text className="text-sm font-PoppinsSemiBold text-indigo-600 dark:text-indigo-300">
              ₦{Number(selectedPlan.price).toLocaleString()}.00
            </Text>
          </View>
        </View>
      )}

      <Button
        size="lg"
        className="mt-4"
        disabled={!selectedPlan || !carrierInfo || isLoading}
        onPress={handleSubmit}
      >
        <RText className="uppercase font-PoppinsSemiBold">
          {isLoading ? "Processing..." : "Buy Data"}
        </RText>
      </Button>
    </View>
  );
};

// ─── Root screen ──────────────────────────────────────────────────────────────
const Topup = () => {
  const isDarkMode = useColorScheme() === "dark";
  const [activeTab, setActiveTab] = useState("airtime");

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <View className="flex flex-row items-center p-4 bg-white dark:bg-background-brandDark border-b border-gray-100 dark:border-gray-800">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2 items-center"
          >
            <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
              Topup
            </Text>
          </TouchableOpacity>
        </View>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <View className="bg-white dark:bg-background-brandDark px-5 pt-4 pb-3 border-b border-gray-100 dark:border-gray-800">
            <TabsList className="flex-row bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              <TabsTrigger
                value="airtime"
                className={`flex-1 py-2.5 rounded-lg items-center justify-center ${
                  activeTab === "airtime"
                    ? "bg-white dark:bg-background-brandDark shadow-sm"
                    : ""
                }`}
              >
                <RText
                  className={`text-sm font-PoppinsSemiBold ${
                    activeTab === "airtime"
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  📞 Airtime
                </RText>
              </TabsTrigger>

              <TabsTrigger
                value="data"
                className={`flex-1 py-2.5 rounded-lg items-center justify-center ${
                  activeTab === "data"
                    ? "bg-white dark:bg-background-brandDark shadow-sm"
                    : ""
                }`}
              >
                <RText
                  className={`text-sm font-PoppinsSemiBold ${
                    activeTab === "data"
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  📶 Data
                </RText>
              </TabsTrigger>
            </TabsList>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TabsContent value="airtime">
              <AirtimeTab />
            </TabsContent>
            <TabsContent value="data">
              <DataTab />
            </TabsContent>
          </ScrollView>
        </Tabs>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Topup;
