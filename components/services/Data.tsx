import { ToastContext } from "@/constants/toast/ToastContext";
import usePhoneValidation from "@/hooks/usePhoneValidation";
import { appwriteConfig, db } from "@/lib/appwrite/config";
import { calculateRewardPoints, getCarrierSlug } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { DataVariation } from "@/types/type";
import BottomSheet from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { ArrowLeft, ChevronDown, Wifi } from "lucide-react-native";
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
import { Coupon } from "../CouponModal";
import CustomButton from "../CustomButton";
import DataPlanSheet from "../DataPlanSheet";
import PhoneInputBlock from "../PhoneInputBlock";
import TodoCard from "../TodoCard";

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

  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  // ── Plan state ─────────────────────────────────────────────────────────────
  // Cache: keyed by carrier slug so plans survive phone-number edits
  const planCache = useRef<Record<string, DataVariation[]>>({});
  const [plans, setPlans] = useState<DataVariation[]>([]);
  const [isFetchingPlans, setIsFetchingPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<DataVariation | null>(null);
  const [planSheetVisible, setPlanSheetVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sheetRef = useRef<BottomSheet>(null);
  const carrierSlug = carrierInfo ? getCarrierSlug(carrierInfo.carrier) : null;
  const rewardPoints = calculateRewardPoints(Number(selectedPlan?.price));

  // ── Fetch (with cache) ─────────────────────────────────────────────────────
  const fetchPlans = useCallback(async (serviceId: string) => {
    // Return cached result immediately — no spinner, no refetch
    if (planCache.current[serviceId]) {
      setPlans(planCache.current[serviceId]);
      return;
    }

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

      const fetched = response.rows as unknown as DataVariation[];
      planCache.current[serviceId] = fetched; // store in cache
      setPlans(fetched);
    } catch (error: any) {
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
      // Do NOT reset selectedPlan here — keep last selection until user changes it
    }
    // Intentionally NOT clearing plans when carrierSlug is null:
    // the last loaded plans remain visible until a new carrier triggers a fetch.
  }, [carrierSlug, fetchPlans]);

  // Reset selection when carrier actually changes to a different network
  const prevCarrierSlug = useRef<string | null>(null);
  useEffect(() => {
    if (carrierSlug && carrierSlug !== prevCarrierSlug.current) {
      setSelectedPlan(null);
      prevCarrierSlug.current = carrierSlug;
    }
  }, [carrierSlug]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      router.push({
        pathname: "/(root)/services/summary",
        params: {
          summaryData: JSON.stringify({
            service: "data",
            product: "Mobile Data",
            customerId: phoneNumber,
            amount: selectedPlan?.price,
            variation: selectedPlan?.variation_id,
            package: `${selectedPlan?.bundle_name} ${selectedPlan?.category} Plan`,
            platform: carrierInfo?.carrier,
            pointsToEarn: rewardPoints,
            pointsBalance: 200,
          }),
        },
      });
    }, 2000);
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

          {/* Loading indicator — only on first fetch (cache miss) */}
          {isFetchingPlans && (
            <View className="items-center py-10 gap-3">
              <ActivityIndicator size="large" color="#065f46" />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-500">
                Loading {carrierInfo?.carrier.split(" ")[0]} plans…
              </Text>
            </View>
          )}

          {/* Plan selector — shown whenever we have plans (cached or fresh) */}
          {plans.length > 0 && !isFetchingPlans && (
            <View>
              <Text className="font-PoppinsMedium text-primary dark:text-white mb-1">
                Data Plan
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                className="flex flex-row justify-between items-center bg-white dark:bg-background-dark p-4 rounded border border-border dark:border-gray-700"
                onPress={() => setPlanSheetVisible(true)}
              >
                {selectedPlan ? (
                  <View className="flex flex-row gap-3 items-center flex-1">
                    <View className="w-9 h-9 rounded items-center justify-center bg-brand/10 dark:bg-brand/15">
                      <Wifi size={16} color="#065f46" />
                    </View>
                    <View className="flex-1">
                      <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-sm capitalize">
                        {selectedPlan.bundle_name}
                      </Text>
                      <Text className="font-PoppinsMedium text-xs text-foregroundMuted dark:text-gray-400">
                        {selectedPlan.validity}
                      </Text>
                    </View>
                    <View className="items-end">
                      {selectedCoupon && (
                        <Text className="text-xs font-RobotoBold text-gray-400 line-through">
                          ₦{Number(selectedPlan.price).toLocaleString()}
                        </Text>
                      )}
                      <Text className="text-sm font-RobotoBold text-brand">
                        ₦{selectedPlan.price}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text className="font-PoppinsMedium text-sm text-foregroundMuted dark:text-gray-400">
                    Select a data plan
                  </Text>
                )}
                <ChevronDown
                  color={isDarkMode ? "#9CA3AF" : "#595F67"}
                  size={20}
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            </View>
          )}

          {/* Empty state */}
          {!carrierInfo && !isFetchingPlans && plans.length === 0 && (
            <View className="items-center justify-center h-[155px] gap-2">
              <Wifi size={44} color={isDarkMode ? "#374151" : "#e5e7eb"} />
              <Text className="text-sm font-PoppinsMedium text-gray-400 dark:text-gray-600 text-center">
                Enter your phone number above{"\n"}to load available data plans
              </Text>
            </View>
          )}

          {plans.length > 0 && (
            <CustomButton
              label={
                isLoading
                  ? "Processing..."
                  : selectedPlan
                    ? `Pay ₦${Number(selectedPlan.price).toLocaleString()}`
                    : "Pay"
              }
              containerClassName="rounded bg-brand"
              textClassName="text-white"
              disabled={!carrierInfo || !selectedPlan || isLoading}
              onPress={handleSubmit}
            />
          )}
        </View>
      </ScrollView>

      {/* Data plan selection sheet */}
      <DataPlanSheet
        visible={planSheetVisible}
        plans={plans}
        selectedId={selectedPlan?.variation_id ?? null}
        onSelect={(plan) => {
          setSelectedPlan(plan);
          setPlanSheetVisible(false);
        }}
        onClose={() => setPlanSheetVisible(false)}
        isDarkMode={isDarkMode}
      />
    </SafeAreaView>
  );
};

export default DataService;
