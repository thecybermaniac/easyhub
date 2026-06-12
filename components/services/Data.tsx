import usePhoneValidation from "@/hooks/usePhoneValidation";
import { calculateRewardPoints, cn, getCarrierSlug } from "@/lib/utils";
import { useDataVariationsStore } from "@/store/dataVariations-store";
import { useUserStore } from "@/store/user-store";
import { DataVariations } from "@/types/type";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight, Plus, Wifi } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Coupon } from "../CouponModal";
import CustomButton from "../CustomButton";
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

type CategoryTab = "daily" | "weekly" | "monthly";

const CATEGORY_TABS: { key: CategoryTab; label: string }[] = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

// ── Skeleton loader (same height as the plans ScrollView card) ────────────
const PlansSkeleton = () => {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={{ opacity: pulseAnim }}
      className="w-full h-[148px] rounded bg-background-dark-100 items-center justify-center"
    >
      <Text className="text-sm font-PoppinsMedium text-foreground-muted-dark text-center px-6">
        Enter your phone number above to load available data bundles
      </Text>
    </Animated.View>
  );
};

const DataService = () => {
  const { user } = useUserStore();
  const { dataVariations } = useDataVariationsStore();
  const {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  } = usePhoneValidation(user?.pref_data);

  const [activeCategory, setActiveCategory] = useState<CategoryTab>("daily");
  const [selectedPlan, setSelectedPlan] = useState<DataVariations | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const carrierSlug = carrierInfo ? getCarrierSlug(carrierInfo.carrier) : null;

  const rewardPoints = calculateRewardPoints(Number(selectedPlan?.price));

  const isDisabled =
    !carrierInfo ||
    !selectedPlan ||
    isLoading ||
    Number(selectedPlan.sale_price) > Number(user?.balance);

  // ── Filter plans by carrier + category ──────────────────────────────────
  const plans = useMemo(() => {
    if (!carrierSlug) return [];

    return dataVariations.filter(
      (plan) =>
        plan.service_id.toLowerCase() === carrierSlug.toLowerCase() &&
        plan.category.toLowerCase() === activeCategory,
    );
  }, [dataVariations, carrierSlug, activeCategory]);

  // Reset selection when carrier changes to a different network
  useEffect(() => {
    setSelectedPlan(null);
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
            package: selectedPlan?.bundle_name,
            platform: carrierInfo?.carrier,
            pointsToEarn: rewardPoints,
            pointsBalance: 200,
          }),
        },
      });
    }, 2000);
  };

  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <View className="flex flex-row justify-between items-center p-4 bg-background-dark-100">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          className="flex flex-row gap-2"
        >
          <ArrowLeft color="white" size={20} />
          <Text className="font-PoppinsMedium text-foreground-dark text-base">
            Purchase Mobile Data
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        <View className="p-4 gap-4">
          <TodoCard
            icon="card"
            title="₦100 Data Coupon"
            description="Enjoy more data, claim now."
            onPress={() => {}}
          />

          <PhoneInputBlock
            phoneNumber={phoneNumber}
            setPhoneNumber={setPhoneNumber}
            carrierInfo={carrierInfo}
            isValidating={isValidating}
            validationError={validationError}
          />

          {!user?.pref_data && (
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

          <Text
            className={cn(
              "font-PoppinsMedium text-primary dark:text-white -mb-3.5 mt-4 capitalize",
            )}
          >
            {carrierSlug
              ? `${carrierSlug === "mtn" ? carrierSlug.toUpperCase() : carrierSlug} Data Bundles`
              : "Data Bundles"}
          </Text>

          {/* Category Tabs — always rendered, disabled until plans are available */}
          <View className="flex-row gap-2 bg-background-dark-100 p-1 rounded">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              const disabled = !carrierSlug;
              return (
                <TouchableOpacity
                  key={tab.key}
                  activeOpacity={0.8}
                  disabled={disabled}
                  onPress={() => {
                    setActiveCategory(tab.key);
                    setSelectedPlan(null);
                  }}
                  className={cn(
                    "flex-1 items-center justify-center py-2 rounded",
                    isActive ? "bg-brand" : "bg-transparent",
                    disabled && "opacity-50",
                  )}
                >
                  <Text
                    className={cn(
                      "font-PoppinsMedium text-sm",
                      isActive ? "text-white" : "text-foreground-muted-dark",
                    )}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Plans listing or skeleton */}
          {!carrierSlug ? (
            <PlansSkeleton />
          ) : (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
              >
                {plans.map((data) => {
                  const isSelected =
                    selectedPlan?.variation_id === data.variation_id;
                  return (
                    <TouchableOpacity
                      key={data.id}
                      activeOpacity={0.8}
                      onPress={() => setSelectedPlan(data)}
                      className={cn(
                        "w-[260px] rounded p-4 border",
                        isSelected
                          ? "border-brand dark:bg-brand/10"
                          : "border-border",
                      )}
                    >
                      <View className="flex-row items-center gap-2 w-full">
                        <View
                          className={cn(
                            "w-12 h-12 rounded items-center justify-center",
                            isSelected ? "bg-brand/30" : "bg-border/20",
                          )}
                        >
                          <Wifi
                            size={24}
                            color={isSelected ? "#ffffff" : "#065f46"}
                          />
                        </View>
                        <View>
                          <Text
                            className={cn(
                              "text-base font-PoppinsBold capitalize",
                              isSelected
                                ? "text-brand"
                                : "text-foreground-dark",
                            )}
                          >
                            {data.bundle_name}
                          </Text>
                          <Text
                            className={cn(
                              "mt-1 font-PoppinsMedium text-xs",
                              isSelected
                                ? "text-foreground-dark"
                                : "text-foreground-muted-dark",
                            )}
                          >
                            Valid for {data.validity.toLowerCase()}
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row justify-end gap-1 mt-4 items-center">
                        {data.price !== data.sale_price && (
                          <Text
                            className={cn(
                              "text-xs line-through font-RobotoBold tracking-wider text-center",
                              isSelected
                                ? "text-brand-foreground"
                                : "text-foreground-muted-dark",
                            )}
                          >
                            ₦{Number(data?.price).toLocaleString()}
                          </Text>
                        )}
                        <Text
                          className={cn(
                            "text-base font-RobotoBold tracking-wider text-center",
                            isSelected ? "text-foreground-dark" : "text-brand",
                          )}
                        >
                          ₦{Number(data?.sale_price).toLocaleString()}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {plans.length === 0 && (
                <View className="items-center justify-center h-[100px] gap-4">
                  <Wifi size={36} color="#9ca3af" />
                  <Text className="text-sm font-PoppinsMedium text-foreground-muted-dark text-center">
                    No {activeCategory} plans available for{" "}
                    {carrierSlug.toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedPlan && (
            <CustomButton
              label={isLoading ? "Processing..." : "Purchase"}
              containerClassName="rounded bg-brand"
              textClassName="text-white"
              disabled={isDisabled}
              onPress={handleSubmit}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DataService;
