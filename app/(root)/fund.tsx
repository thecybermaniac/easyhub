import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { images } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import { useCardStore } from "@/store/card-store";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  Trash2,
} from "lucide-react-native";
import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

type PayMethod = "saved_card" | "checkout";

export default function FundScreen() {
  const { user, setUser } = useUserStore();
  const {
    cards,
    isLoading: cardsLoading,
    fetchCards,
    deleteCard,
  } = useCardStore();
  const { showConfirm } = useContext(ToastContext);
  const { token } = useAuth();

  const [selectedMethod, setSelectedMethod] = useState<PayMethod>("checkout");
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);

  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLinkingCard, setIsLinkingCard] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formattedBalance = useMemo(() => {
    const balance = parseFloat(user?.balance ?? "0");
    return balance.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [user?.balance]);

  // ─── Load saved cards on mount (persisted store, no refetch unless empty) ─
  useEffect(() => {
    fetchCards(token!);
  }, [token]);

  // ─── Default to the default/first saved card once cards are available ────
  useEffect(() => {
    if (cards.length === 0) {
      setSelectedMethod("checkout");
      setSelectedCardId(null);
      return;
    }
    const defaultCard = cards.find((c) => c.is_default) ?? cards[0];
    setSelectedCardId((prev) =>
      prev && cards.some((c) => c.id === prev) ? prev : defaultCard.id,
    );
    setSelectedMethod("saved_card");
  }, [cards]);

  const selectedCard = cards.find((c) => c.id === selectedCardId) ?? null;

  // ─── Unlink card ──────────────────────────────────────────────────────────
  const handleUnlinkCard = (cardId: number) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card || !user?.id) return;

    showConfirm({
      title: "Delete Linked Card",
      description: `Are you sure you want to delete ${card.bank} card ending in ${card.last4}? Removing the card will allow you to link another one.`,
      icon: "card",
      variant: "danger",
      confirmLabel: "Delete",
      onConfirm: async () => {
        const success = await deleteCard(token!, card.id);
        if (!success) {
          setError("Failed to delete card. Please try again.");
        }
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
      if (selectedMethod === "saved_card" && selectedCard) {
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
    if (!selectedCard) return;
    setIsLoading(true);

    const response = await fetch(`${BASE_URL}/paystack/charge`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        authorization_code: selectedCard.authorization_code,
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
      setIsLoading(false);
      return;
    }

    const depositAmount = result.transaction.amount;

    // Update DB
    const res = await fetch(`${BASE_URL}/user/balance`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        amount: Number(depositAmount),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error ?? "Something went wrong.");
    }

    // Update local store
    const newBalance = parseFloat(user?.balance ?? "0") + depositAmount;
    setUser((prev) =>
      prev ? { ...prev, balance: newBalance.toString() } : prev,
    );

    setIsLoading(false);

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
    const response = await fetch(`${BASE_URL}/paystack/initialize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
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
    setIsLinkingCard(true);

    try {
      const response = await fetch(`${BASE_URL}/paystack/initialize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: 50,
          mode: "card_link",
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message ?? "Failed to start card linking.");
        setIsLinkingCard(false);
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
      setIsLinkingCard(false);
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
            <ArrowLeft color="white" size={20} />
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

            {cardsLoading ? (
              <View className="flex flex-row items-center gap-3 bg-background-dark-100 p-4 rounded">
                <ActivityIndicator size="small" color="#9ca3af" />
                <Text className="text-foreground-muted-dark font-PoppinsRegular text-sm">
                  Loading payment options...
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {/* Saved cards — only when linked */}
                {cards.map((card) => (
                  <TouchableOpacity
                    key={card.id}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedCardId(card.id);
                      setSelectedMethod("saved_card");
                    }}
                    className={`flex flex-row items-center gap-3 p-4 rounded border ${
                      selectedMethod === "saved_card" &&
                      selectedCardId === card.id
                        ? "border-brand bg-brand/5"
                        : "border-border bg-background-dark-100"
                    }`}
                  >
                    <View className="bg-brand/10 p-2 rounded-full">
                      <CreditCard size={18} color="#9ca3af" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-foreground-dark font-PoppinsMedium text-sm capitalize">
                        {card.bank} {card.card_type?.replace("_", " ")} card
                      </Text>
                      <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs mt-0.5">
                        **** **** **** {card.last4} · Expires {card.exp_month}/
                        {card.exp_year.slice(-2)}
                      </Text>
                    </View>
                    <View className="flex flex-row items-center gap-2">
                      <TouchableOpacity
                        onPress={() => handleUnlinkCard(card.id)}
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
                            selectedMethod === "saved_card" &&
                            selectedCardId === card.id
                              ? "#065f46"
                              : "#6b7280",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor:
                            selectedMethod === "saved_card" &&
                            selectedCardId === card.id
                              ? "#065f46"
                              : "transparent",
                        }}
                      >
                        {selectedMethod === "saved_card" &&
                          selectedCardId === card.id && (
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
                ))}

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

                {/* Link debit card — plain nav row, always available */}
                {cards.length <= 0 && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleLinkCard}
                    disabled={isLinkingCard}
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
                    {isLinkingCard ? (
                      <ActivityIndicator size="small" color="#9ca3af" />
                    ) : (
                      <ChevronRight size={18} color="#9ca3af" />
                    )}
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* ── Amount input (always visible, in its own card) ─── */}
          <View className="bg-background-dark-100 rounded p-4 mt-4">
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
