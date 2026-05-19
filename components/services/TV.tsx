import { ToastContext } from "@/constants/toast/ToastContext";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { TVVariation } from "@/types/type";
import BottomSheet from "@gorhom/bottom-sheet";
import axios from "axios";
import { router } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  SatelliteDish,
  Tv,
} from "lucide-react-native";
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
import AppBottomSheet from "../AppBottomSheet";
import CouponModal, { Coupon } from "../CouponModal";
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

const PRESET_AMOUNTS = ["1000", "1500", "2000", "5000"];

const TVService = () => {
  const { user, setUser } = useUserStore();
  const { showToast, showConfirm } = useContext(ToastContext);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [accountId, setAccountId] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("DStv");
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

  const sheetRef = useRef<BottomSheet>(null);
  const rewardPoints = Math.ceil(Number(selectedPlan?.price) / 100);
  const couponDiscount = selectedCoupon ? selectedCoupon.discount : 0;

  const fetchPlans = useCallback(async (serviceId: string) => {
    setIsFetchingPlans(true);
    try {
      const response = await axios.get<{ code: string; data: TVVariation[] }>(
        VTU_TV_VARIATIONS_URL,
        {
          params: { service_id: serviceId },
        },
      );

      if (response.data.code !== "success")
        throw new Error("Non-success response from vtu.ng");

      const available = response.data.data.filter(
        (v) => v.availability.toLowerCase() === "available",
      );

      setTvVariations(available);
    } catch (error: any) {
      Keyboard.dismiss();
      showToast({
        type: "error",
        title: "Error fetching data variations",
        description: error.message,
      });
    } finally {
      Keyboard.dismiss();
      setIsFetchingPlans(false);
    }
  }, []);

  useEffect(() => {
    if (subscriptionType !== "renew") {
      if (selectedPlatform) {
        fetchPlans(selectedPlatform.toLowerCase());
      } else {
        setTvVariations([]);
        setSelectedPlan(null);
      }
    }
  }, [selectedPlatform, fetchPlans]);

  const openPurchaseSheet = () => {
    Keyboard.dismiss();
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

  const handleAccountIdChange = async (text: string) => {
    const digits = text.replace(/[^0-9]/g, "");
    setAccountId(digits);
    setVerifiedName(null); // reset on every change
    setVerificationError("");

    const requiredLength = subscriptionType === "startimes" ? 11 : 10; // renew | change → 10, startimes → 11

    if (digits.length !== requiredLength || !selectedPlatform) return;

    setIsVerifying(true);
    Keyboard.dismiss();
    try {
      const response = await fetch("/api/services/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: digits,
          service_id: selectedPlatform.toLowerCase(),
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setVerificationError(result.message || "Invalid IUC number");
        return;
      }

      // vtu.ng typically returns the account name in data.name or data.customer_name
      const name = result.data?.name ?? result.data?.customer_name ?? null;
      setVerifiedName(name);
    } catch (err: any) {
      setVerificationError(err.message || "Invalid IUC number");
    } finally {
      setIsVerifying(false);
    }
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
                  const totalPrice = Number(plan.price) - couponDiscount;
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
                      <View className="flex-row justify-between gap-2 mt-4 items-center">
                        <Text
                          className={cn(
                            "text-xs font-RobotoBold tracking-wider text-center",
                            isSelected
                              ? "text-primary-foreground"
                              : "text-brand",
                          )}
                        >
                          Current
                        </Text>
                        <View>
                          {selectedCoupon && (
                            <Text
                              className={cn(
                                "text-sm font-RobotoBold tracking-wider text-center line-through",
                                isSelected
                                  ? "text-primary-foreground/70"
                                  : "text-foregroundMuted dark:text-gray-600",
                              )}
                            >
                              ₦{Number(plan.price).toLocaleString()}
                            </Text>
                          )}
                          <Text
                            className={cn(
                              "text-base font-RobotoBold tracking-wider text-center",
                              isSelected
                                ? "text-primary-foreground"
                                : "text-foregroundMuted dark:text-gray-400",
                            )}
                          >
                            ₦{totalPrice.toLocaleString()}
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
              label={`Pay ₦${selectedPlan ? (Number(selectedPlan?.price) - couponDiscount).toLocaleString() : 0}`}
              containerClassName="bg-brand rounded"
              textClassName="text-white"
              disabled={!selectedPlan || !accountId || !selectedPlatform}
              onPress={openPurchaseSheet}
            />
          )}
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
          product: "TV Subscription",
          customerId: accountId,
          platform: selectedPlatform,
          amount: Number(selectedPlan?.price ?? 0) - couponDiscount,
          pointsToEarn: rewardPoints,
          service: "tv",
          package: selectedPlan?.package_bouquet,
        }}
        onConfirm={handleConfirmPayment}
      />
    </SafeAreaView>
  );
};

export default TVService;
