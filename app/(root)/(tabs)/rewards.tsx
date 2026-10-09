import { getTier } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { router } from "expo-router";
import {
  Award,
  ChevronRight,
  Clock,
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
        className="mr-3"
        style={{ width: 220 }}
      >
        {/* Main card body */}
        <View
          className="rounded-t px-5 pt-5 pb-4"
          style={{ backgroundColor: coupon.color }}
        >
          {/* Service tag */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="px-2.5 py-1 rounded-full bg-foreground-muted-dark/20">
              <Text className="text-white text-[10px] font-PoppinsMedium">
                {coupon.service}
              </Text>
            </View>
            <Tag size={14} color="#9ca3af" strokeWidth={2} />
          </View>

          {/* Discount amount */}
          <Text className="text-white font-PoppinsBold text-4xl -tracking-tight">
            {coupon.discount}
          </Text>
          <Text className="text-white font-PoppinsRegular text-xs opacity-80 mt-0.5">
            {coupon.label}
          </Text>
        </View>

        {/* Expiry strip */}
        <View className="bg-gray-800 rounded-b -mt-1 px-4 py-2.5 flex-row items-center gap-1.5">
          <Clock size={11} color="#9ca3af" strokeWidth={2} />
          <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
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
        className="flex-row items-center gap-4 bg-background-dark-100 rounded px-4 py-4 mb-3"
      >
        {/* Icon */}
        <View
          className="w-11 h-11 rounded items-center justify-center"
          style={{ backgroundColor: offer.iconBg }}
        >
          <IconComponent size={20} color={offer.iconColor} strokeWidth={2} />
        </View>

        {/* Text */}
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-sm font-PoppinsSemiBold text-foreground-dark">
              {offer.title}
            </Text>
            <View className="bg-brand/20 px-2 py-0.5 rounded-full">
              <Text className="text-[10px] font-PoppinsBold text-brand">
                +{offer.points} pts
              </Text>
            </View>
          </View>
          <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark mt-1 leading-4">
            {offer.description}
          </Text>
        </View>

        {/* Points badge + arrow */}
        <View className="items-end gap-1">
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
    <Text className="text-sm font-PoppinsSemiBold text-foreground-dark">
      {title}
    </Text>
    {action && (
      <TouchableOpacity onPress={onAction}>
        <Text className="text-xs font-PoppinsMedium text-foreground-muted-dark">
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

  const tier = getTier("silver");
  const progressPercent = tier.nextAt
    ? Math.min((points / tier.nextAt) * 100, 100)
    : 100;

  const handleInvite = async () => {
    try {
      await Share.share({
        message: `Join me on VTUApp and get rewarded! Use my referral code ${storeUser?.refCode} to sign up and earn bonus points. Download now 👉 https://vtuapp.com/invite/${storeUser?.refCode}`,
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
    <SafeAreaView className="bg-background-dark flex-1">
      {/* ── Header ── */}
      <View className="mx-4 pt-5 pb-2">
        <Text className="text-2xl font-PoppinsBold text-foreground-dark -tracking-tight">
          Rewards
        </Text>
        <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark mt-0.5">
          Earn points on every transaction and redeem for discounts.
        </Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* ════════════════════════════════════════════════════
            POINTS BALANCE CARD
        ════════════════════════════════════════════════════ */}
        <View className="mx-4 mt-4">
          <View className="rounded overflow-hidden bg-brand">
            {/* Top section */}
            <View className="px-6 pt-6 pb-5">
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-xs font-PoppinsRegular text-foreground-dark/70 mb-1 tracking-widest uppercase">
                    Your Loyalty Points
                  </Text>
                  <Text className="text-5xl font-PoppinsBold text-foreground-dark -tracking-tight">
                    {points.toLocaleString()}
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
                    <Text className="text-xs font-PoppinsRegular text-foreground-dark/80">
                      Progress to {tier.next}
                    </Text>
                    <Text className="text-xs font-PoppinsMedium text-foreground-dark">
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
                  <Text className="text-[10px] font-PoppinsRegular text-brand-foreground mt-1.5">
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
          </View>
        </View>

        {/* ════════════════════════════════════════════════════
            REFERRAL CODE CARD
        ════════════════════════════════════════════════════ */}
        <View className="mx-4 mt-4">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleInvite}
            className="bg-background-dark-100 rounded p-4 flex-row items-center gap-4"
          >
            <View className="w-11 h-11 rounded items-center justify-center bg-foreground-muted-dark/10">
              <Share2 size={18} color="#f8f8f880" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                Your referral code
              </Text>
              <Text className="text-base font-PoppinsBold text-foreground-dark tracking-widest mt-0.5">
                {storeUser?.referral_code}
              </Text>
            </View>
            <View className="bg-gray-900 dark:bg-white px-4 py-2 rounded">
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
          <View className="px-4">
            <SectionLabel
              title="Your Coupons"
              action={`${COUPONS.length} available`}
            />
          </View>

          {COUPONS.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mx-4 mb-2"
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
        <View className="mx-4 mt-6">
          <SectionLabel title="Ways to Earn" />
          {OFFERS.map((offer) => (
            <OfferRow key={offer.id} offer={offer} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RewardsScreen;
