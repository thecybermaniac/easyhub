import { useUserStore } from "@/store/user-store";
import { router } from "expo-router";
import {
  Award,
  ChevronRight,
  Clock,
  Copy,
  Gift,
  Share2,
  Sparkles,
  Tag,
  Trophy,
  Users,
  Zap,
} from "lucide-react-native";
import React, { useRef } from "react";
import {
  Animated,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Coupon {
  id: string;
  code: string;
  label: string;
  discount: string;
  expiry: string;
  color: string;
  textColor: string;
  dotColor: string;
  service: string;
}

interface RewardOffer {
  id: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  points: number;
  action: string;
  onPress: () => void;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const COUPONS: Coupon[] = [
  {
    id: "1",
    code: "SAVE10VTU",
    label: "10% Off Airtime",
    discount: "10%",
    expiry: "Jun 30, 2026",
    color: "#111827",
    textColor: "#ffffff",
    dotColor: "#374151",
    service: "Airtime",
  },
  {
    id: "2",
    code: "DATA500",
    label: "₦500 Off Data",
    discount: "₦500",
    expiry: "Jul 15, 2026",
    color: "#1e3a5f",
    textColor: "#ffffff",
    dotColor: "#2563eb",
    service: "Data Bundle",
  },
  {
    id: "3",
    code: "TVFREE",
    label: "Free TV Sub Month",
    discount: "FREE",
    expiry: "Jun 15, 2026",
    color: "#3b0764",
    textColor: "#ffffff",
    dotColor: "#7c3aed",
    service: "TV Subscription",
  },
];

// ─── Points Tier Config ───────────────────────────────────────────────────────

const getTier = (points: number) => {
  if (points >= 10000)
    return { label: "Platinum", color: "#06b6d4", next: null, nextAt: null };
  if (points >= 5000)
    return {
      label: "Gold",
      color: "#f59e0b",
      next: "Platinum",
      nextAt: 10000,
    };
  if (points >= 1000)
    return { label: "Silver", color: "#94a3b8", next: "Gold", nextAt: 5000 };
  return { label: "Bronze", color: "#b45309", next: "Silver", nextAt: 1000 };
};

// ─── Coupon Card ──────────────────────────────────────────────────────────────

const CouponCard: React.FC<{ coupon: Coupon }> = ({ coupon }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();

  const onPressOut = () =>
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

  const handleCopy = () => {
    // Replace with Clipboard.setStringAsync(coupon.code) if @react-native-clipboard installed
    console.log("Copied:", coupon.code);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handleCopy}
        activeOpacity={1}
        className="mr-4"
        style={{ width: 220 }}
      >
        {/* Main card body */}
        <View
          className="rounded-2xl px-5 pt-5 pb-4"
          style={{ backgroundColor: coupon.color }}
        >
          {/* Service tag */}
          <View className="flex-row items-center justify-between mb-4">
            <View
              className="px-2.5 py-1 rounded-full"
              style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            >
              <Text className="text-white text-[10px] font-PoppinsMedium">
                {coupon.service}
              </Text>
            </View>
            <Tag size={14} color="rgba(255,255,255,0.5)" strokeWidth={2} />
          </View>

          {/* Discount amount */}
          <Text className="text-white font-PoppinsBold text-4xl -tracking-tight">
            {coupon.discount}
          </Text>
          <Text className="text-white font-PoppinsRegular text-xs opacity-80 mt-0.5">
            {coupon.label}
          </Text>

          {/* Dashed separator with circles */}
          <View className="flex-row items-center my-4">
            <View
              className="w-5 h-5 rounded-full -ml-7"
              style={{ backgroundColor: "#f3f4f6" }}
            />
            <View className="flex-1 border-t border-dashed border-white opacity-30 mx-1" />
            <View
              className="w-5 h-5 rounded-full -mr-7"
              style={{ backgroundColor: "#f3f4f6" }}
            />
          </View>

          {/* Code + copy */}
          <View className="flex-row items-center justify-between">
            <Text
              className="font-PoppinsBold text-sm tracking-widest"
              style={{ color: "rgba(255,255,255,0.9)" }}
            >
              {coupon.code}
            </Text>
            <TouchableOpacity
              onPress={handleCopy}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Copy size={14} color="rgba(255,255,255,0.7)" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Expiry strip */}
        <View className="bg-gray-100 dark:bg-gray-800 rounded-b-2xl -mt-1 px-5 py-2.5 flex-row items-center gap-1.5">
          <Clock size={11} color="#9ca3af" strokeWidth={2} />
          <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted">
            Expires {coupon.expiry}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Offer Row ────────────────────────────────────────────────────────────────

const OfferRow: React.FC<{ offer: RewardOffer }> = ({ offer }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const IconComponent = offer.icon;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPressIn={() =>
          Animated.spring(scaleAnim, {
            toValue: 0.98,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
          }).start()
        }
        onPress={offer.onPress}
        activeOpacity={1}
        className="flex-row items-center gap-4 bg-white dark:bg-background-dark rounded-2xl px-4 py-4 mb-3"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 1,
        }}
      >
        {/* Icon */}
        <View
          className="w-11 h-11 rounded-xl items-center justify-center"
          style={{ backgroundColor: offer.iconBg }}
        >
          <IconComponent size={20} color={offer.iconColor} strokeWidth={2} />
        </View>

        {/* Text */}
        <View className="flex-1">
          <Text className="text-sm font-PoppinsSemiBold text-primary-foreground">
            {offer.title}
          </Text>
          <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5 leading-4">
            {offer.description}
          </Text>
        </View>

        {/* Points badge + arrow */}
        <View className="items-end gap-1">
          <View className="bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
            <Text className="text-[10px] font-PoppinsSemiBold text-amber-600 dark:text-amber-400">
              +{offer.points} pts
            </Text>
          </View>
          <ChevronRight size={14} color="#9ca3af" strokeWidth={2} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Section Header ───────────────────────────────────────────────────────────

const SectionLabel: React.FC<{
  title: string;
  action?: string;
  onAction?: () => void;
}> = ({ title, action, onAction }) => (
  <View className="flex-row items-center justify-between mb-3">
    <Text className="text-sm font-PoppinsSemiBold text-primary-foreground">
      {title}
    </Text>
    {action && (
      <TouchableOpacity onPress={onAction}>
        <Text className="text-xs font-PoppinsMedium text-primary-foregroundMuted underline">
          {action}
        </Text>
      </TouchableOpacity>
    )}
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const RewardsScreen = () => {
  const { user: storeUser } = useUserStore();

  // Replace with real points from storeUser when available
  const points: number = (storeUser as any)?.points ?? 1240;
  const referralCode: string =
    (storeUser as any)?.referral_code ?? "VTU-HARRISON";

  const tier = getTier(points);
  const progressPercent = tier.nextAt
    ? Math.min((points / tier.nextAt) * 100, 100)
    : 100;

  const handleInvite = async () => {
    try {
      await Share.share({
        message: `Join me on VTUApp and get rewarded! Use my referral code ${referralCode} to sign up and earn bonus points. Download now 👉 https://vtuapp.com/invite/${referralCode}`,
      });
    } catch (_) {}
  };

  const OFFERS: RewardOffer[] = [
    {
      id: "invite",
      icon: Users,
      iconColor: "#2563eb",
      iconBg: "#eff6ff",
      title: "Invite & Earn",
      description:
        "Earn 500 points for every friend who signs up with your code.",
      points: 500,
      action: "Share",
      onPress: handleInvite,
    },
    {
      id: "first_data",
      icon: Zap,
      iconColor: "#16a34a",
      iconBg: "#f0fdf4",
      title: "Buy Your First Data Bundle",
      description: "Complete your first data purchase to unlock bonus points.",
      points: 200,
      action: "Go",
      onPress: () => router.push("/(root)/(tabs)"),
    },
    {
      id: "daily_login",
      icon: Sparkles,
      iconColor: "#d97706",
      iconBg: "#fffbeb",
      title: "Daily Check-in",
      description:
        "Open the app every day to collect your daily streak reward.",
      points: 50,
      action: "Claim",
      onPress: () => {},
    },
    {
      id: "complete_profile",
      icon: Award,
      iconColor: "#7c3aed",
      iconBg: "#faf5ff",
      title: "Complete Your Profile",
      description: "Fill in your service preferences to earn a profile bonus.",
      points: 100,
      action: "Go",
      onPress: () => router.push("/(root)/settings"),
    },
    {
      id: "first_tv",
      icon: Trophy,
      iconColor: "#db2777",
      iconBg: "#fdf2f8",
      title: "Subscribe to a TV Plan",
      description: "Make your first TV subscription payment to earn points.",
      points: 300,
      action: "Go",
      onPress: () => router.push("/(root)/(tabs)"),
    },
  ];

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* ── Header ── */}
        <View className="px-5 pt-5 pb-2">
          <Text className="text-2xl font-PoppinsBold text-primary-foreground -tracking-tight">
            Rewards
          </Text>
          <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5">
            Earn points on every transaction and redeem for discounts.
          </Text>
        </View>

        {/* ════════════════════════════════════════════════════
            POINTS BALANCE CARD
        ════════════════════════════════════════════════════ */}
        <View className="mx-5 mt-4">
          <View
            className="rounded-3xl overflow-hidden"
            style={{ backgroundColor: "#111827" }}
          >
            {/* Top section */}
            <View className="px-6 pt-6 pb-5">
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-xs font-PoppinsRegular text-gray-400 mb-1 tracking-widest uppercase">
                    Your Points
                  </Text>
                  <Text className="text-5xl font-PoppinsBold text-white -tracking-tight">
                    {points.toLocaleString()}
                  </Text>
                  <Text className="text-xs font-PoppinsRegular text-gray-400 mt-1">
                    ≈ ₦{(points * 0.5).toLocaleString()} redemption value
                  </Text>
                </View>

                {/* Tier badge */}
                <View
                  className="px-3 py-1.5 rounded-full border"
                  style={{
                    borderColor: tier.color,
                    backgroundColor: `${tier.color}20`,
                  }}
                >
                  <Text
                    className="text-xs font-PoppinsSemiBold"
                    style={{ color: tier.color }}
                  >
                    {tier.label}
                  </Text>
                </View>
              </View>

              {/* Progress to next tier */}
              {tier.nextAt && (
                <View className="mt-5">
                  <View className="flex-row justify-between mb-1.5">
                    <Text className="text-[10px] font-PoppinsRegular text-gray-400">
                      Progress to {tier.next}
                    </Text>
                    <Text className="text-[10px] font-PoppinsMedium text-gray-300">
                      {points.toLocaleString()} / {tier.nextAt.toLocaleString()}
                    </Text>
                  </View>
                  <View className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundColor: tier.color,
                      }}
                    />
                  </View>
                  <Text className="text-[10px] font-PoppinsRegular text-gray-500 mt-1.5">
                    {(tier.nextAt - points).toLocaleString()} points to{" "}
                    {tier.next}
                  </Text>
                </View>
              )}

              {tier.nextAt === null && (
                <View className="mt-4 flex-row items-center gap-2">
                  <Sparkles size={14} color={tier.color} />
                  <Text
                    className="text-xs font-PoppinsMedium"
                    style={{ color: tier.color }}
                  >
                    You've reached the highest tier!
                  </Text>
                </View>
              )}
            </View>

            {/* Bottom action strip */}
            <TouchableOpacity
              activeOpacity={0.8}
              className="flex-row items-center justify-between px-6 py-4 border-t border-gray-800"
            >
              <View className="flex-row items-center gap-2">
                <Gift size={15} color="#9ca3af" strokeWidth={2} />
                <Text className="text-xs font-PoppinsMedium text-gray-400">
                  Redeem points for discounts
                </Text>
              </View>
              <ChevronRight size={15} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ════════════════════════════════════════════════════
            REFERRAL CODE CARD
        ════════════════════════════════════════════════════ */}
        <View className="mx-5 mt-4">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleInvite}
            className="bg-white dark:bg-background-dark rounded-2xl px-5 py-4 flex-row items-center gap-4"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 6,
              elevation: 2,
            }}
          >
            <View className="w-11 h-11 rounded-xl items-center justify-center bg-gray-100 dark:bg-gray-800">
              <Share2 size={18} color="#111827" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted">
                Your referral code
              </Text>
              <Text className="text-base font-PoppinsBold text-primary-foreground tracking-widest mt-0.5">
                {referralCode}
              </Text>
            </View>
            <View className="bg-gray-900 dark:bg-white px-4 py-2 rounded-xl">
              <Text className="text-xs font-PoppinsSemiBold text-white dark:text-gray-900">
                Share
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ════════════════════════════════════════════════════
            COUPONS
        ════════════════════════════════════════════════════ */}
        <View className="mt-6">
          <View className="px-5">
            <SectionLabel
              title="Your Coupons"
              action={`${COUPONS.length} available`}
            />
          </View>

          {COUPONS.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: 4,
              }}
            >
              {COUPONS.map((coupon) => (
                <CouponCard key={coupon.id} coupon={coupon} />
              ))}
            </ScrollView>
          ) : (
            <View className="mx-5 bg-white dark:bg-background-dark rounded-2xl px-5 py-8 items-center gap-2">
              <Tag size={28} color="#d1d5db" strokeWidth={1.5} />
              <Text className="text-sm font-PoppinsMedium text-primary-foregroundMuted text-center">
                No coupons yet.{"\n"}Complete offers below to earn some!
              </Text>
            </View>
          )}
        </View>

        {/* ════════════════════════════════════════════════════
            REWARD OFFERS
        ════════════════════════════════════════════════════ */}
        <View className="px-5 mt-6">
          <SectionLabel title="Ways to Earn" />
          {OFFERS.map((offer) => (
            <OfferRow key={offer.id} offer={offer} />
          ))}
        </View>

        {/* ════════════════════════════════════════════════════
            POINTS HISTORY TEASER
        ════════════════════════════════════════════════════ */}
        <View className="px-5 mt-2">
          <TouchableOpacity
            activeOpacity={0.8}
            className="flex-row items-center justify-between bg-white dark:bg-background-dark rounded-2xl px-4 py-4"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 6,
              elevation: 1,
            }}
          >
            <View className="flex-row items-center gap-3">
              <View className="w-11 h-11 rounded-xl items-center justify-center bg-gray-100 dark:bg-gray-800">
                <Clock size={18} color="#111827" strokeWidth={2} />
              </View>
              <View>
                <Text className="text-sm font-PoppinsSemiBold text-primary-foreground">
                  Points History
                </Text>
                <Text className="text-xs font-PoppinsRegular text-primary-foregroundMuted mt-0.5">
                  See all your earned and spent points
                </Text>
              </View>
            </View>
            <ChevronRight size={16} color="#9ca3af" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RewardsScreen;
