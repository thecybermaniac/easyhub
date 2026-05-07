import { ToastContext } from "@/constants/toast/ToastContext";
import usePhoneValidation from "@/hooks/usePhoneValidation";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { cn, getCarrierSlug } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { DataVariation } from "@/types/type";
import BottomSheet from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight, Wifi } from "lucide-react-native";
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
import { Query } from "react-native-appwrite";
import { SafeAreaView } from "react-native-safe-area-context";
import AppBottomSheet from "../AppBottomSheet";
import CouponModal, { Coupon } from "../CouponModal";
import CustomButton from "../CustomButton";
import PhoneInputBlock from "../PhoneInputBlock";
import TodoCard from "../TodoCard";
import { Separator } from "../ui/separator";

const VTU_DATA_URL = "https://vtu.ng/wp-json/api/v2/variations/data";

const AVAILABLE_COUPONS: Coupon[] = [
  {
    id: "coupon_1",
    title: "₦100 Data Coupon",
    description: "Get ₦100 off your next data subscription.",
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

const DataService = () => {
  const { user, setUser } = useUserStore();
  const { showToast } = useContext(ToastContext);
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [amount, setAmount] = useState(0);
  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [plans, setPlans] = useState<DataVariation[]>([]);
  const [isFetchingPlans, setIsFetchingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<DataVariation | null>(null);
  const [activeTab, setActiveTab] = useState<
    "daily" | "weekly" | "monthly" | "hot"
  >("hot");

  const sheetRef = useRef<BottomSheet>(null);
  const carrierSlug = carrierInfo ? getCarrierSlug(carrierInfo.carrier) : null;
  const couponDiscount = selectedCoupon ? selectedCoupon.discount : 0;

  const fetchPlans = useCallback(async (serviceId: string) => {
    setIsFetchingPlans(true);
    try {
      const response = await db.listRows({
        databaseId: appwriteConfig.dbId,
        tableId: "data_variations",
        queries: [
          Query.equal("service_id", serviceId),
          Query.orderAsc("price"),
        ],
      });

      setPlans(response.rows as unknown as DataVariation[]);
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
    if (carrierSlug) {
      fetchPlans(carrierSlug);
      setActiveTab("hot");
    } else {
      setPlans([]);
      setSelectedPlan(null);
    }
  }, [carrierSlug, fetchPlans]);

  const openPurchaseSheet = () => {
    sheetRef.current?.expand();
  };

  const handleConfirmPayment = async (pin: string) => {
    try {
      // ── Step 1: Purchase airtime via API route ─────────────────
      const response = await fetch("/api/topup/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phoneNumber,
          variation_id: selectedPlan?.variation_id,
          plan_name: selectedPlan?.bundle_name,
          network_id: carrierSlug ?? "mtn",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        showToast({
          type: "error",
          title: "Data purchase failed.",
          description:
            result.message ?? "Something went wrong. Please try again.",
          duration: 6000,
        });
        return;
      }

      const currentBalance = parseFloat(user?.balance ?? "0");
      const newBalance =
        currentBalance - Number(amount) - Number(selectedCoupon?.discount);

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
          amount: selectedPlan?.price,
          message:
            "Your data purchase was successfully processed. Jolly with our affordable data anytime.",
          service: "data",
          phoneNumber,
        },
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Data purchase failed",
        description: err.message ?? "Something went wrong. Please try again.",
        duration: 6000,
      });
    }
  };

  const handleCouponSelect = (coupon: Coupon | null) => {
    setSelectedCoupon(coupon);
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="flex flex-row gap-2"
        >
          <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
          <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
            Mobile Data
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        <View className="p-5 gap-4">
          <TodoCard
            icon="card"
            title="₦100 Data Coupon"
            description="Enjoy more data, claim now."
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
              <Text className="dark:text-primary-foregroundMuted text-foregroundMuted capitalize font-PoppinsMedium text-xs">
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

          {carrierInfo && isFetchingPlans && (
            <View className="items-center py-10 gap-3 h-[150px]">
              <ActivityIndicator size="large" color="#6366f1" />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-500">
                Loading {carrierInfo?.carrier.split(" ")[0]} plans…
              </Text>
            </View>
          )}

          {carrierInfo && plans.length > 0 && !isFetchingPlans && (
            <View>
              <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
                Data Plans
              </Text>
              {/* Tabs */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                className="mb-4"
              >
                <View className="flex-row gap-2">
                  {(["hot", "daily", "weekly", "monthly"] as const).map(
                    (tab) => (
                      <TouchableOpacity
                        key={tab}
                        activeOpacity={0.8}
                        onPress={() => setActiveTab(tab)}
                        className={`px-4 py-1.5 rounded border ${
                          activeTab === tab
                            ? "bg-brand border-brand"
                            : "bg-transparent border-border dark:border-gray-600"
                        }`}
                      >
                        <Text
                          className={`text-xs font-PoppinsSemiBold capitalize ${
                            activeTab === tab
                              ? "text-white"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {tab === "hot" ? "🔥 Hot Deals" : tab}
                        </Text>
                      </TouchableOpacity>
                    ),
                  )}
                </View>
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
              >
                {plans
                  .filter((plan) =>
                    activeTab === "hot"
                      ? plan.is_hot_deal === true
                      : plan.category === activeTab,
                  )
                  .map((plan) => {
                    const isSelected =
                      selectedPlan?.variation_id === plan.variation_id;
                    const totalPrice = Number(plan.sale_price) - couponDiscount;
                    return (
                      <TouchableOpacity
                        key={plan.variation_id}
                        activeOpacity={0.8}
                        onPress={() => setSelectedPlan(plan)}
                        className={cn(
                          "w-[160px] h-[120px] rounded p-6 gap-1 border relative",
                          isSelected
                            ? "border-brand bg-brand/50 dark:bg-brand/20"
                            : "border-border dark:border-gray-700",
                        )}
                      >
                        <View className="flex-row items-center justify-center gap-2 w-full mt-4">
                          <Text
                            className={cn(
                              "text-base font-PoppinsBold capitalize",
                              isSelected
                                ? "text-brand"
                                : "text-gray-500 dark:text-white",
                            )}
                          >
                            {plan.bundle_name}
                          </Text>
                          <Separator
                            className={cn("w-4", isSelected && "!bg-brand")}
                          />
                          <Text
                            numberOfLines={1}
                            className={cn(
                              "text-base font-PoppinsBold capitalize",
                              isSelected
                                ? "text-brand"
                                : "text-gray-500 dark:text-white",
                            )}
                          >
                            {plan.validity}
                          </Text>
                        </View>
                        <View className="flex-row justify-center mt-auto gap-2 items-center">
                          {selectedCoupon && (
                            <Text
                              className={cn(
                                "text-xs font-RobotoBold tracking-wider text-center line-through",
                                isSelected
                                  ? "text-primary-foreground"
                                  : "text-foregroundMuted dark:text-gray-600",
                              )}
                            >
                              ₦{Number(plan.price).toLocaleString()}
                            </Text>
                          )}
                          <Text
                            className={cn(
                              "text-sm font-RobotoBold tracking-wider text-center",
                              isSelected
                                ? "text-primary-foreground"
                                : "text-foregroundMuted dark:text-gray-400",
                            )}
                          >
                            ₦{totalPrice.toLocaleString()}
                          </Text>
                        </View>
                        {plan.points && (
                          <View
                            className={cn(
                              "rounded-full w-[50px] py-1 absolute right-2 top-2",
                              isSelected
                                ? "bg-brand"
                                : "bg-brand/50 dark:bg-brand/20",
                            )}
                          >
                            <Text
                              className={cn(
                                "font-PoppinsBold text-[8px] text-center",
                                isSelected ? "text-white" : "text-brand",
                              )}
                            >
                              +{plan.points} Pts
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>

              {/* Empty state per tab */}
              {plans.filter((p) =>
                activeTab === "hot" ? p.is_hot_deal : p.category === activeTab,
              ).length === 0 && (
                <View className="items-center py-8 gap-2">
                  <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-600 text-center">
                    No {activeTab} plans available
                  </Text>
                </View>
              )}
            </View>
          )}

          {!carrierInfo && !isFetchingPlans && (
            <View className="items-center justify-center h-[155px] gap-2">
              <Wifi size={44} color={isDarkMode ? "#374151" : "#e5e7eb"} />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-600 text-center">
                Enter your phone number above{"\n"}to load available data plans
              </Text>
            </View>
          )}

          {plans.length > 0 && (
            <CustomButton
              label="Buy Data"
              containerClassName="rounded bg-brand"
              textClassName="text-white"
              disabled={!carrierInfo || !selectedPlan}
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
          product: `${selectedPlan?.bundle_name} ${selectedPlan?.validity} Data Bundle`,
          customerId: phoneNumber,
          carrier: carrierInfo?.carrier ?? "Unknown",
          amount: Number(selectedPlan?.sale_price ?? 0) - couponDiscount,
          discount: selectedCoupon?.discount,
          pointsToEarn: selectedPlan?.points,
          pointsBalance: 100,
          setTotalAmount: (amt) => {
            setAmount(amt);
          },
        }}
        onConfirm={handleConfirmPayment}
      />
    </SafeAreaView>
  );
};

export default DataService;
