import CouponModal, { Coupon } from "@/components/CouponModal";
import CustomButton from "@/components/CustomButton";
import PinBottomSheet from "@/components/PinBottomSheet";
import { AVAILABLE_COUPONS } from "@/constants/data";
import { ToastContext } from "@/context/toast/ToastContext";
import { fetchAPI } from "@/lib/fetch";
import {
  handleAirtimePurchase,
  handleDataPurchase,
  handlePowerPurchase,
  handleTvPurchase,
} from "@/lib/functions";
import { calculateDiscount, cn, verifyPin } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronDown } from "lucide-react-native";
import React, { useContext, useMemo, useRef, useState } from "react";
import { ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ServiceType = "airtime" | "data" | "tv" | "power";

interface PaymentSummary {
  service: ServiceType;

  product: string;
  customerId: string;
  customerName?: string;

  phone?: string;
  variation?: string;
  platform?: string;

  package?: string;

  amount: number;
  fee?: number;

  pointsBalance?: number;
  pointsToEarn?: number;

  setTotalAmount?: (amount: number) => void;
}

type SummaryRow =
  | {
      type: "text";
      label: string;
      key: keyof PaymentSummary;
      accent?: boolean;
      bold?: boolean;
      mono?: boolean;
    }
  | {
      type: "points-earned";
    };

const SERVICE_ROWS: Record<ServiceType, SummaryRow[]> = {
  airtime: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Phone Number",
      key: "customerId",
    },
    {
      type: "text",
      label: "Network",
      key: "platform",
    },
    {
      type: "text",
      label: "Amount",
      key: "amount",
    },
  ],

  data: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Phone Number",
      key: "customerId",
    },
    {
      type: "text",
      label: "Network",
      key: "platform",
    },
    {
      type: "text",
      label: "Plan",
      key: "package",
    },
    {
      type: "text",
      label: "Bundle Price",
      key: "amount",
    },
  ],

  tv: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Smartcard / IUC Number",
      key: "customerId",
    },
    {
      type: "text",
      label: "Account Name",
      key: "customerName",
    },
    {
      type: "text",
      label: "Package",
      key: "package",
    },
    {
      type: "text",
      label: "Service Platform",
      key: "platform",
    },
    {
      type: "text",
      label: "Package Price",
      key: "amount",
    },
  ],

  power: [
    {
      type: "text",
      label: "Product",
      key: "product",
    },
    {
      type: "text",
      label: "Meter / Account Number",
      key: "customerId",
    },
    {
      type: "text",
      label: "Variation",
      key: "variation",
    },
    {
      type: "text",
      label: "Amount",
      key: "amount",
    },
  ],
};

const GLOBAL_ROWS: SummaryRow[] = [{ type: "points-earned" }];

export default function ServiceSummaryScreen() {
  const { user, setUser } = useUserStore();
  const { showToast, showAlert } = useContext(ToastContext);
  const [usePoints, setUsePoints] = useState(false);
  const { summaryData } = useLocalSearchParams();
  const summary: PaymentSummary = JSON.parse(summaryData as string);
  const [couponModalVisible, setCouponModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  const sheetRef = useRef<BottomSheet>(null);
  const attemptsRef = useRef(0);
  const MAX_ATTEMPTS = 4;

  const openPinSheet = () => {
    sheetRef.current?.expand();
  };

  const SERVICE_HANDLERS: Record<
    ServiceType,
    () => Promise<{ successMessage: string; statusParams: Record<string, any> }>
  > = {
    power: () => handlePowerPurchase(summary),
    airtime: () => handleAirtimePurchase(summary),
    data: () => handleDataPurchase(summary),
    tv: () => handleTvPurchase(summary),
  };

  const rows = useMemo(
    () => [...SERVICE_ROWS[summary.service], ...GLOBAL_ROWS],
    [summary.service],
  );

  const handleCouponSelect = (coupon: Coupon | null) => {
    setSelectedCoupon(coupon);
  };

  const handleCompletePurchase = async (pin: string) => {
    try {
      const userResponse = await fetchAPI(`/api/db/get-user?id=${user?.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (userResponse.user) {
        const validPin = await verifyPin(
          pin,
          userResponse.user.transaction_pin,
        );

        if (!validPin) {
          attemptsRef.current += 1;
          const remaining = MAX_ATTEMPTS - attemptsRef.current;

          if (attemptsRef.current >= MAX_ATTEMPTS) {
            sheetRef.current?.close();
            console.log("Max PIN attempts reached — handle lockout here");
            showAlert({
              title: "Account Temporarily Locked",
              description:
                "You have exceeded the maximum number of PIN attempts. Please try again later.",
              icon: "lock-closed",
              variant: "danger",
            });
            return;
          }

          showAlert({
            title: "Incorrect PIN",
            description: `${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
            icon: "key-outline",
            variant: "danger",
          });
          return;
        }
      } else {
        throw new Error("User not found");
      }

      // Reset attempts on success
      attemptsRef.current = 0;

      const handler = SERVICE_HANDLERS[summary.service];
      const { successMessage, statusParams } = await handler();

      const currentBalance = parseFloat(user?.balance ?? "0");
      const discount = calculateDiscount(
        summary.amount,
        summary.pointsBalance,
        usePoints,
        selectedCoupon?.discount,
      );
      const newBalance = currentBalance - discount;

      await fetchAPI("/api/db/update-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user?.id,
          balance: newBalance.toString(),
        }),
      });

      setUser((prev) =>
        prev ? { ...prev, balance: newBalance.toString() } : prev,
      );

      router.replace({
        pathname: "/(root)/services/status",
        params: {
          status: "success",
          amount: summary.amount,
          message: successMessage,
          ...statusParams,
        },
      });
    } catch (err: any) {
      showToast({
        type: "error",
        message: "Something went wrong. Please try again.",
        duration: 8000,
      });
    }
  };

  const renderSummaryRows = () => {
    const visibleRows = rows.filter((row) => {
      if (row.type === "text") {
        const value = summary[row.key];

        return value !== undefined && value !== null && value !== "";
      }

      if (row.type === "points-earned") {
        return summary.pointsToEarn !== undefined && summary.pointsToEarn > 0;
      }

      return false;
    });

    return visibleRows.map((row, index) => {
      const showDivider = index !== 0;

      let content: React.ReactNode = null;

      // ── Text Rows ────────────────────────────────────────────────────────

      if (row.type === "text") {
        content = (
          <Row
            label={row.label}
            value={String(summary[row.key])}
            accent={row.accent}
            bold={row.bold}
            mono={row.mono}
            amount={row.key === "amount"}
          />
        );
      }

      // ── Points Earned ───────────────────────────────────────────────────

      if (row.type === "points-earned") {
        content = (
          <View className="flex-row justify-between items-center py-[11px]">
            <Text className="text-[13px] font-PoppinsMedium text-foreground-muted-dark dark:text-primary-foregroundMuted">
              Points to Earn
            </Text>

            <View className="flex-row items-center gap-1 bg-brand/10 px-2.5 py-1 rounded-full">
              <Text className="text-[12px] font-PoppinsSemiBold text-brand">
                +{summary.pointsToEarn?.toLocaleString()} pts
              </Text>
            </View>
          </View>
        );
      }

      return (
        <React.Fragment key={`${row.type}-${index}`}>
          {showDivider && <Divider />}
          {content}
        </React.Fragment>
      );
    });
  };

  return (
    <SafeAreaView className="bg-background-dark">
      <ScrollView
        contentContainerStyle={{ height: "100%", gap: 4, padding: 20 }}
      >
        <Text className="text-foreground-dark font-PoppinsMedium text-base text-center mb-4">
          Purchase Summary
        </Text>
        <View className="rounded bg-background-dark-100 px-4 py-1 mt-4">
          {renderSummaryRows()}
        </View>
        <View className="flex-row justify-between items-center mt-4 bg-background-dark-100 p-3 rounded">
          <View className="">
            <Text className="text-foreground-dark font-PoppinsMedium">
              Use Loyalty Points
            </Text>
            <Text className="text-foreground-muted-dark text-xs font-PoppinsRegular leading-3">
              {summary.pointsBalance} Available
            </Text>
          </View>
          <Switch
            value={usePoints}
            onValueChange={setUsePoints}
            trackColor={{
              false: "#D1D5DB",
              true: "#065f46",
            }}
            disabled={
              summary.pointsBalance === undefined || summary.pointsBalance <= 0
            }
            thumbColor="#FFFFFF"
            className="w-20 h-9 disabled:opacity-50"
          />
        </View>
        <View className="mt-4">
          <Text className="font-PoppinsMedium text-foreground-dark mb-1">
            Apply Coupon
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            className="flex flex-row justify-between items-center bg-background-dark-100 p-4 rounded"
            onPress={() => setCouponModalVisible(true)}
          >
            <View className="flex flex-row gap-4 items-center">
              <Ionicons
                name="ticket"
                size={20}
                color="#9ca3af"
                className="bg-foregroundMuted/10 dark:bg-primary-foregroundMuted/5 p-2 rounded-full"
              />
              <View>
                <Text className="text-foreground-dark capitalize font-PoppinsMedium text-sm">
                  {selectedCoupon
                    ? selectedCoupon.title
                    : `${AVAILABLE_COUPONS.length} Active`}
                </Text>
                <Text
                  className={cn(
                    "text-xs font-PoppinsMedium",
                    selectedCoupon
                      ? "text-brand"
                      : "text-foreground-muted-dark",
                  )}
                >
                  {selectedCoupon
                    ? `₦${selectedCoupon.discount} discount applied`
                    : "None selected"}
                </Text>
              </View>
            </View>
            <ChevronDown color="#9ca3af" size={20} />
          </TouchableOpacity>
        </View>
        <View className="mt-4 flex-row justify-between items-end border-b border-background-dark pb-2">
          <Text className="text-foreground-muted-dark text-base font-PoppinsMedium">
            Subtotal:
          </Text>
          <View className="flex-row items-center gap-1">
            {summary.amount !=
              calculateDiscount(
                summary.amount,
                summary.pointsBalance,
                usePoints,
                selectedCoupon?.discount,
              ) && (
              <Text className="text-foreground-muted-dark font-RobotoMedium line-through text-xs">
                ₦{Number(summary.amount).toLocaleString()}
              </Text>
            )}
            <Text className="text-foreground-dark text-base font-RobotoBold tracking-wider">
              ₦
              {calculateDiscount(
                summary.amount,
                summary.pointsBalance,
                usePoints,
                selectedCoupon?.discount,
              ).toLocaleString()}
            </Text>
          </View>
        </View>
        <View className="mt-4 gap-2">
          <CustomButton label="Continue Payment" onPress={openPinSheet} />
          <TouchableOpacity
            activeOpacity={0.8}
            className="bg-transparent flex-row justify-center items-center h-12"
            onPress={() => router.back()}
          >
            <Text className="text-foreground-muted-dark font-PoppinsMedium">
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <CouponModal
        visible={couponModalVisible}
        coupons={AVAILABLE_COUPONS}
        selectedId={selectedCoupon?.id ?? null}
        onSelect={handleCouponSelect}
        onClose={() => setCouponModalVisible(false)}
      />

      <PinBottomSheet
        ref={sheetRef}
        onConfirm={(pin) => handleCompletePurchase(pin)}
      />
    </SafeAreaView>
  );
}

const Row = ({
  label,
  value,
  bold,
  mono,
  accent,
  amount,
}: {
  label: string;
  value: string;
  bold?: boolean;
  mono?: boolean;
  accent?: boolean;
  amount?: boolean;
}) => (
  <View className="flex-row justify-between items-center py-[11px]">
    <Text className="text-[13px] font-PoppinsMedium text-foreground-muted-dark dark:text-primary-foregroundMuted">
      {label}
    </Text>

    <Text
      className={[
        "capitalize",

        bold
          ? "font-PoppinsSemiBold text-[14px] text-brand"
          : accent
            ? "text-[13px] text-brand font-PoppinsMedium"
            : "text-[13px] text-foreground-dark font-PoppinsRegular",
      ].join(" ")}
    >
      {amount ? Number(value).toLocaleString() : value}
      {amount && " NGN"}
    </Text>
  </View>
);

export const Divider = () => <View className="h-px bg-border/10" />;
