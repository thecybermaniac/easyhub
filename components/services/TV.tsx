import { ToastContext } from "@/constants/toast/ToastContext";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { TVVariation } from "@/types/type";
import BottomSheet from "@gorhom/bottom-sheet";
import axios from "axios";
import { router } from "expo-router";
import { ArrowLeft, SatelliteDish, Tv } from "lucide-react-native";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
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
import TodoCard from "../TodoCard";

const VTU_TV_VARIATIONS_URL = "https://vtu.ng/wp-json/api/v2/variations/tv";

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

const TVService = () => {
  const { user, setUser } = useUserStore();
  const { showToast, showConfirm } = useContext(ToastContext);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [accountId, setAccountId] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("DStv");

  // Cache keyed by platform — plans survive number edits and tab switches
  const planCache = useRef<Record<string, TVVariation[]>>({});
  const [tvVariations, setTvVariations] = useState<TVVariation[]>([]);
  const [isFetchingPlans, setIsFetchingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<TVVariation | null>(null);

  const [amount, setAmount] = useState("");
  const [subscriptionType, setSubscriptionType] = useState<
    "renew" | "change" | "startimes" | null
  >(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [verifiedName, setVerifiedName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const sheetRef = useRef<BottomSheet>(null);
  const rewardPoints = Math.ceil(Number(selectedPlan?.price) / 100);

  const requiredLength = selectedPlatform === "Startimes" ? 11 : 10;

  // ── Fetch plans (with cache) ───────────────────────────────────────────────
  const fetchPlans = useCallback(async (serviceId: string) => {
    const key = serviceId.toLowerCase();

    if (planCache.current[key]) {
      setTvVariations(planCache.current[key]);
      return;
    }

    setIsFetchingPlans(true);
    try {
      const response = await axios.get<{ code: string; data: TVVariation[] }>(
        VTU_TV_VARIATIONS_URL,
        { params: { service_id: key } },
      );

      if (response.data.code !== "success")
        throw new Error("Non-success response from vtu.ng");

      const available = response.data.data.filter(
        (v) => v.availability.toLowerCase() === "available",
      );

      planCache.current[key] = available;
      setTvVariations(available);
    } catch (error: any) {
      Keyboard.dismiss();
      showToast({
        type: "error",
        title: "Error fetching TV packages",
        description: error.message,
      });
    } finally {
      Keyboard.dismiss();
      setIsFetchingPlans(false);
    }
  }, []);

  // ── Verify account ─────────────────────────────────────────────────────────
  const verifyAccount = useCallback(
    async (digits: string, platform: string) => {
      setIsVerifying(true);
      setVerificationError("");
      setVerifiedName(null);
      Keyboard.dismiss();

      try {
        const response = await fetch("/api/services/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer_id: digits,
            service_id: platform.toLowerCase(),
          }),
        });

        const result = await response.json();

        if (!result.success) {
          setVerificationError(result.message || "Invalid IUC number");
          return;
        }

        const name = result.data?.name ?? result.data?.customer_name ?? null;
        setVerifiedName(name);
      } catch (err: any) {
        setVerificationError(err.message || "Invalid IUC number");
      } finally {
        setIsVerifying(false);
      }
    },
    [],
  );

  // ── On platform change: fetch plans + re-verify if number is complete ──────
  const prevPlatform = useRef(selectedPlatform);
  useEffect(() => {
    if (subscriptionType !== "renew") {
      fetchPlans(selectedPlatform);
    }

    if (
      selectedPlatform !== prevPlatform.current &&
      accountId.length === (selectedPlatform === "Startimes" ? 11 : 10)
    ) {
      verifyAccount(accountId, selectedPlatform);
    }

    // Reset plan selection on platform change
    if (selectedPlatform !== prevPlatform.current) {
      setSelectedPlan(null);
    }

    prevPlatform.current = selectedPlatform;
  }, [selectedPlatform, subscriptionType, fetchPlans]);

  // ── Account input ──────────────────────────────────────────────────────────
  const handleAccountIdChange = async (text: string) => {
    const digits = text.replace(/[^0-9]/g, "");
    setAccountId(digits);
    setVerifiedName(null);
    setVerificationError("");

    if (digits.length === requiredLength && selectedPlatform) {
      verifyAccount(digits, selectedPlatform);
    }
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      router.push({
        pathname: "/(root)/services/summary",
        params: {
          summaryData: JSON.stringify({
            service: "tv",
            product: "TV Subscription",
            customerId: accountId,
            customerName: verifiedName,
            variation: selectedPlan?.variation_id,
            platform: selectedPlatform.toLowerCase(),
            amount: selectedPlan?.price,
            pointsToEarn: rewardPoints,
            pointsBalance: 200,
          }),
        },
      });
    }, 2000);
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
              TV Subscription
            </Text>
          </TouchableOpacity>
        </View>

        <View className="p-5 gap-4">
          <TodoCard
            icon="ticket"
            title="40% Subscription Discount"
            description="Enjoy unlimited entertainment. Claim now."
            isDarkMode={isDarkMode}
            onPress={() => setCouponModalVisible(true)}
          />
          <View>
            <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
              Select Platform
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
            >
              {["DStv", "GOtv", "Startimes"].map((platform) => {
                const isSelected = platform === selectedPlatform;
                return (
                  <TouchableOpacity
                    key={platform}
                    activeOpacity={0.8}
                    onPress={() => setSelectedPlatform(platform)}
                    className={cn(
                      "w-[109px] rounded p-4 gap-1 border relative",
                      isSelected
                        ? "border-brand bg-brand"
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

          <View className="relative gap-2">
            <CustomInput
              label="Smartcard or IUC Number"
              placeholder="000 0000 0000"
              value={accountId}
              onChangeText={(text) => handleAccountIdChange(text)}
              keyboardType="number-pad"
              maxLength={selectedPlatform !== "Startimes" ? 10 : 11}
              icon={Tv}
            />
            {verifiedName && (
              <View className="flex-row justify-between mt-2 bg-background-dark p-3 rounded">
                <Text className="text-primary-foregroundMuted font-PoppinsMedium">
                  Account Name
                </Text>
                <Text className="text-primary-foreground font-PoppinsMedium">
                  {verifiedName}
                </Text>
              </View>
            )}
            {isVerifying && (
              <ActivityIndicator
                size="small"
                color="#065f46"
                className="absolute right-5 top-10"
              />
            )}
            {verificationError && (
              <Text className="text-xs font-PoppinsMedium text-red-500 ml-1">
                {verificationError.trim()}
              </Text>
            )}
          </View>

          {selectedPlatform && isFetchingPlans && (
            <View className="items-center py-10 gap-3">
              <ActivityIndicator size="large" color="#065f46" />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-500">
                Loading {selectedPlatform} packages…
              </Text>
            </View>
          )}

          {selectedPlatform && tvVariations.length > 0 && !isFetchingPlans && (
            <View>
              <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
                {selectedPlatform} Packages
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
              >
                {tvVariations.map((plan) => {
                  const isSelected =
                    selectedPlan?.variation_id === plan.variation_id;
                  return (
                    <TouchableOpacity
                      key={plan.variation_id}
                      activeOpacity={0.8}
                      onPress={() => setSelectedPlan(plan)}
                      className={cn(
                        "w-[260px] rounded p-4 border",
                        isSelected
                          ? "border-brand bg-brand/50 dark:bg-brand/20"
                          : "border-border dark:border-gray-700",
                      )}
                    >
                      <View className="flex-row items-center gap-2 w-full">
                        <View
                          className={cn(
                            "w-12 h-12 rounded items-center justify-center",
                            isSelected
                              ? "bg-brand/10 dark:bg-brand/15"
                              : "bg-gray-100 dark:bg-gray-800",
                          )}
                        >
                          <SatelliteDish
                            size={17}
                            color={
                              isSelected
                                ? "#ffffff"
                                : isDarkMode
                                  ? "#9CA3AF"
                                  : "#6B7280"
                            }
                          />
                        </View>
                        <View>
                          <Text
                            className={cn(
                              "text-base font-PoppinsBold capitalize",
                              isSelected
                                ? "text-brand"
                                : "text-gray-500 dark:text-white",
                            )}
                          >
                            {plan.package_bouquet}
                          </Text>
                          <Text
                            className={cn(
                              "mt-1 font-PoppinsMedium",
                              isSelected
                                ? "text-primary-foreground/70"
                                : "text-foregroundMuted dark:text-primary-foregroundMuted ",
                            )}
                          >
                            30 Channels
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row justify-end gap-2 mt-4 items-center">
                        <View>
                          <Text
                            className={cn(
                              "text-base font-RobotoBold tracking-wider text-center",
                              isSelected
                                ? "text-primary-foreground"
                                : "text-foregroundMuted dark:text-gray-400",
                            )}
                          >
                            ₦{Number(plan?.price).toLocaleString()}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {!selectedPlatform && !isFetchingPlans && (
            <View className="items-center justify-center h-[155px] gap-2">
              <SatelliteDish
                size={44}
                color={isDarkMode ? "#374151" : "#e5e7eb"}
              />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-600 text-center">
                Select a TV platform above{"\n"}to load available packages
              </Text>
            </View>
          )}

          {tvVariations.length > 0 && (
            <CustomButton
              label={
                isLoading
                  ? "Processing..."
                  : selectedPlan
                    ? `Pay ₦${Number(selectedPlan.price).toLocaleString()}`
                    : "Pay"
              }
              containerClassName="bg-brand rounded"
              textClassName="text-white"
              disabled={
                !selectedPlan || !accountId || !selectedPlatform || isLoading
              }
              onPress={handleSubmit}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TVService;
