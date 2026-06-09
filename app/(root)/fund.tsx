import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { images } from "@/constants";
import { CARD_AUTH_STORE_KEY } from "@/constants/data";
import { ToastContext } from "@/constants/toast/ToastContext";
import { fetchAPI } from "@/lib/fetch";
import { useUserStore } from "@/store/user-store";
import { StoredCardAuthorization } from "@/types/type";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  Trash2,
} from "lucide-react-native";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PayMethod = "saved_card" | "checkout";

export default function FundScreen() {
  const { user, setUser } = useUserStore();
  const { showConfirm } = useContext(ToastContext);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [linkedCard, setLinkedCard] = useState<StoredCardAuthorization | null>(
    null,
  );
  const [checkingCard, setCheckingCard] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<PayMethod>("checkout");

  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Load saved card on mount ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(CARD_AUTH_STORE_KEY);
        if (raw) {
          const parsed: StoredCardAuthorization = JSON.parse(raw);
          if (parsed.reusable) {
            setLinkedCard(parsed);
            setSelectedMethod("saved_card");
          }
        }
      } catch {
        // treat as no card
      } finally {
        setCheckingCard(false);
      }
    })();
  }, []);

  // ─── Unlink card ──────────────────────────────────────────────────────────
  const handleUnlinkCard = () => {
    showConfirm({
      title: "Delete Linked Card",
      description: `Are you sure you want to delete ${linkedCard?.bank} card ending in ${linkedCard?.last4}? Removing the card will allow you to link another one.`,
      icon: "card",
      variant: "danger",
      confirmLabel: "Delete",
      onConfirm: async () => {
        await SecureStore.deleteItemAsync(CARD_AUTH_STORE_KEY);
        setLinkedCard(null);
        setSelectedMethod("checkout");
      },
    });
  };

  // ─── Deposit button handler ───────────────────────────────────────────────
  const handleDeposit = async () => {
    Keyboard.dismiss();
    if (!amount || parseFloat(amount) < 100) return;

    setError(null);
    setIsLoading(true);

    try {
      if (selectedMethod === "saved_card" && linkedCard) {
        await chargeCard();
      } else {
        await initializeCheckout();
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Charge saved card directly ───────────────────────────────────────────
  const chargeCard = async () => {
    if (!linkedCard) return;

    const response = await fetch("/api/paystack/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorization_code: linkedCard.authorization_code,
        email: linkedCard.email,
        amount: parseFloat(amount),
      }),
    });

    const result = await response.json();

    if (result.requires_action) {
      router.push({
        pathname: "/paystack",
        params: {
          authorizationUrl: result.authorization_url,
          reference: result.reference,
          amount,
          mode: "deposit",
        },
      });
      return;
    }

    if (!result.success) {
      setError(result.message ?? "Charge failed. Please try again.");
      return;
    }

    const depositAmount = result.transaction.amount;
    const newBalance = parseFloat(user?.balance ?? "0") + depositAmount;

    // Update DB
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

    // Update local store
    setUser((prev) =>
      prev ? { ...prev, balance: newBalance.toString() } : prev,
    );

    router.replace({
      pathname: "/paystack/status",
      params: {
        status: "success",
        amount: depositAmount.toString(),
        method: "saved_card",
      },
    });
  };

  // ─── Open Paystack checkout WebView ──────────────────────────────────────
  const initializeCheckout = async () => {
    const response = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user?.email,
        amount: parseFloat(amount),
        mode: "deposit",
      }),
    });

    const result = await response.json();

    if (!result.success) {
      setError(result.message ?? "Failed to initialize payment.");
      return;
    }

    router.push({
      pathname: "/paystack",
      params: {
        authorizationUrl: result.authorization_url,
        reference: result.reference,
        amount,
        mode: "deposit",
      },
    });
  };

  // ─── Link card navigation ─────────────────────────────────────────────────
  const handleLinkCard = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user?.email,
          amount: 50,
          mode: "card_link",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message ?? "Failed to start card linking.");
        return;
      }

      router.push({
        pathname: "/paystack",
        params: {
          authorizationUrl: result.authorization_url,
          reference: result.reference,
          amount: "50",
          mode: "card_link",
        },
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const buttonDisabled = isLoading || !amount || parseFloat(amount) < 100;
  const buttonLabel = isLoading
    ? "Processing..."
    : selectedMethod === "saved_card"
      ? `Pay with Debit Card`
      : "Deposit";

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-background-dark-100">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
            <Text className="font-PoppinsMedium text-foreground-dark text-base">
              Fund Your Account
            </Text>
          </TouchableOpacity>
        </View>

        <View className="p-5 gap-5">
          {/* ── Pay with ──────────────────────────────────────── */}
          <View>
            <Text className="text-foreground-dark font-PoppinsMedium mb-2">
              Select Payment Method
            </Text>

            {checkingCard ? (
              <View className="flex flex-row items-center gap-3 bg-background-dark-100 p-4 rounded">
                <ActivityIndicator size="small" color="#9ca3af" />
                <Text className="text-foreground-muted-dark font-PoppinsRegular text-sm">
                  Loading payment options...
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {/* Saved card — only when linked */}
                {linkedCard && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setSelectedMethod("saved_card")}
                    className={`flex flex-row items-center gap-3 p-4 rounded border ${
                      selectedMethod === "saved_card"
                        ? "border-brand bg-brand/5"
                        : "border-border bg-background-dark-100"
                    }`}
                  >
                    <View className="bg-brand/10 p-2 rounded-full">
                      <CreditCard size={18} color="#9ca3af" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-foreground-dark font-PoppinsMedium text-sm capitalize">
                        {linkedCard.bank}{" "}
                        {linkedCard.card_type.replace("_", " ")} card
                      </Text>
                      <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5">
                        **** **** **** {linkedCard.last4} · Expires{" "}
                        {linkedCard.exp_month}/{linkedCard.exp_year.slice(-2)}
                      </Text>
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <TouchableOpacity
                        onPress={handleUnlinkCard}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </TouchableOpacity>
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          borderWidth: 2,
                          borderColor:
                            selectedMethod === "saved_card"
                              ? "#065f46"
                              : "#6b7280",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor:
                            selectedMethod === "saved_card"
                              ? "#065f46"
                              : "transparent",
                        }}
                      >
                        {selectedMethod === "saved_card" && (
                          <View
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: "white",
                            }}
                          />
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Paystack checkout */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedMethod("checkout")}
                  className={`flex flex-row items-center gap-3 p-4 rounded border ${
                    selectedMethod === "checkout"
                      ? "border-brand bg-brand/5"
                      : "border-border bg-background-dark-100"
                  }`}
                >
                  <View className="bg-emerald-500/10 p-2 rounded-full">
                    <Ionicons
                      name="shield-checkmark"
                      size={18}
                      color="#10b981"
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-foreground-dark font-PoppinsMedium text-sm">
                      Paystack Checkout
                    </Text>
                    <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5">
                      Card, bank transfer, USSD
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      borderWidth: 2,
                      borderColor:
                        selectedMethod === "checkout" ? "#065f46" : "#6b7280",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor:
                        selectedMethod === "checkout"
                          ? "#065f46"
                          : "transparent",
                    }}
                  >
                    {selectedMethod === "checkout" && (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "white",
                        }}
                      />
                    )}
                  </View>
                </TouchableOpacity>

                {/* Link debit card — only when no card linked, plain nav row */}
                {!linkedCard && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleLinkCard}
                    disabled={isLoading}
                    className="flex flex-row items-center gap-3 p-4 rounded border border-border bg-background-dark-100"
                  >
                    <View className="bg-blue-500/10 p-2 rounded-full">
                      <Ionicons name="card-outline" size={18} color="#3b82f6" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-foreground-dark font-PoppinsMedium text-sm">
                        Link debit card
                      </Text>
                      <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5">
                        Save card for quick future deposits
                      </Text>
                    </View>
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#9ca3af" />
                    ) : (
                      <ChevronRight size={18} color="#9ca3af" />
                    )}
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* ── Amount input (always visible) ────────────────── */}
          <View className="mt-4">
            <CustomInput
              label="Amount"
              placeholder="Enter deposit amount"
              value={amount}
              onChangeText={(text) => {
                setAmount(text);
                setError(null);
              }}
              keyboardType="number-pad"
              amountField
            />
            {error ? (
              <Text className="text-red-500 font-PoppinsRegular text-xs mt-2">
                {error}
              </Text>
            ) : (
              <View className="flex-row items-center gap-1 mt-2">
                <Ionicons name="information-circle" size={14} color="#9ca3af" />
                <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                  Minimum deposit amount is ₦100
                </Text>
              </View>
            )}
          </View>

          {/* ── Deposit button ────────────────────────────────── */}
          <CustomButton
            label={buttonLabel}
            disabled={buttonDisabled}
            onPress={handleDeposit}
            containerClassName="bg-brand rounded"
            textClassName="text-white"
          />

          <View className="flex-col justify-center items-center mt-10">
            <Text className="text-foreground-muted-dark font-PoppinsMedium text-xs">
              Powered by
            </Text>
            <Image
              source={images.paystack}
              resizeMode="contain"
              className="w-32 h-10"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
