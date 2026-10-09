import { useAuth } from "@/context/AuthContext";
import { useCardStore } from "@/store/card-store";
import { useUserStore } from "@/store/user-store";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, ShieldCheck } from "lucide-react-native";
import React, { useCallback, useRef, useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export default function PaystackWebViewScreen() {
  const { authorizationUrl, reference, amount, mode } = useLocalSearchParams<{
    authorizationUrl: string;
    reference: string;
    amount: string;
    /** "deposit" | "card_link" */
    mode: string;
  }>();

  const isCardLink = mode === "card_link";

  const { user, setUser } = useUserStore();
  const { addCard } = useCardStore();
  const { token } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusText, setStatusText] = useState("Connecting securely...");
  const progressAnim = useRef(new Animated.Value(0)).current;

  // ─── Progress animation ───────────────────────────────────────────────────
  const animateProgress = (toValue: number) => {
    Animated.timing(progressAnim, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadProgress = ({ nativeEvent }: any) => {
    const p = nativeEvent.progress;
    animateProgress(p);
    if (p > 0.3) setStatusText("Loading payment page...");
    if (p > 0.7) setStatusText("Almost ready...");
  };

  const handleLoadEnd = () => {
    animateProgress(1);
    setTimeout(() => setIsLoading(false), 400);
  };

  // ─── Core verify handler ──────────────────────────────────────────────────
  const handleVerify = useCallback(
    async (ref: string) => {
      if (isVerifying) return;
      setIsVerifying(true);

      try {
        setStatusText(
          isCardLink ? "Saving card details..." : "Verifying payment...",
        );
        setIsLoading(true);

        const response = await fetch(`${BASE_URL}/paystack/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reference: ref }),
        });

        const result = await response.json();

        if (!result.success) {
          router.replace({
            pathname: "/paystack/status",
            params: { status: "failed", message: result.message },
          });
          return;
        }

        // ── Card-link path ─────────────────────────────────────────────────
        if (isCardLink) {
          const authorization = result.authorization;

          if (!authorization.reusable) {
            // The card came back as non-reusable — surface a friendly error
            router.replace({
              pathname: "/paystack/status",
              params: {
                status: "failed",
                message:
                  "This card cannot be saved for future charges. Please try a different card.",
              },
            });
            return;
          }

          // Persist the card to the backend (user_cards table) instead of
          // on-device SecureStore, so it's available across devices/reinstalls.
          const saveResult = await fetch(`${BASE_URL}/cards/store`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              authorization_code: authorization.authorization_code,
              bank: authorization.bank,
              card_type: authorization.card_type,
              brand: authorization.brand,
              last4: authorization.last4,
              exp_month: authorization.exp_month,
              exp_year: authorization.exp_year,
              signature: authorization.signature,
              reusable: authorization.reusable,
            }),
          });

          const cardData = await saveResult.json();

          if (!saveResult.ok) {
            router.replace({
              pathname: "/paystack/status",
              params: {
                status: "failed",
                message:
                  cardData?.message ?? "Failed to save card. Please try again.",
              },
            });
            return;
          }

          // Update the local, persisted card store immediately so the fund
          // screen doesn't need to refetch from the API.
          addCard(cardData.card);

          // Credit user back the ₦50 tokenization charge
          const tokenizationAmount = result.transaction.amount;
          const currentBalance = parseFloat(user?.balance ?? "0");
          const newBalance = currentBalance + tokenizationAmount;

          await fetch(`${BASE_URL}/user/balance`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              amount: Number(tokenizationAmount),
            }),
          });

          setUser((prev) =>
            prev ? { ...prev, balance: newBalance.toString() } : prev,
          );

          router.replace({
            pathname: "/paystack/status",
            params: {
              status: "card_linked",
              last4: authorization.last4,
              bank: authorization.bank,
              cardType: authorization.card_type,
            },
          });
          return;
        }

        // ── Normal deposit path ────────────────────────────────────────────
        const depositAmount = result.transaction.amount;
        const currentBalance = parseFloat(user?.balance ?? "0");
        const newBalance = currentBalance + depositAmount;

        await fetch(`${BASE_URL}/user/balance`, {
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

        setUser((prev) =>
          prev ? { ...prev, balance: newBalance.toString() } : prev,
        );

        router.replace({
          pathname: "/paystack/status",
          params: {
            status: "success",
            amount: depositAmount.toString(),
            method: "checkout",
          },
        });
      } catch {
        router.replace({
          pathname: "/paystack/status",
          params: { status: "failed", message: "Verification error" },
        });
      } finally {
        setIsVerifying(false);
      }
    },
    [user, setUser, isCardLink, addCard],
  );

  // ─── Injected JS: detect success / cancel inside Paystack checkout ────────
  const injectedJS = `
    (function() {
      const check = setInterval(function() {
        const bodyText = document.body.innerText.toLowerCase();
        if (
          bodyText.includes("payment successful") ||
          bodyText.includes("transaction successful")
        ) {
          window.ReactNativeWebView.postMessage("PAYMENT_SUCCESS");
          clearInterval(check);
        }
      }, 1000);

      document.addEventListener('click', function(e) {
        const target = e.target;
        const buttonText = (target.innerText || target.value || "").toLowerCase().trim();
        if (
          buttonText === 'cancel' ||
          buttonText === 'cancel payment' ||
          buttonText === 'cancel transaction'
        ) {
          window.ReactNativeWebView.postMessage("PAYMENT_CANCELLED");
        }
      }, true);
    })();
    true;
  `;

  const handleMessage = (event: any) => {
    const data = event.nativeEvent.data;

    if (data === "PAYMENT_SUCCESS") handleVerify(reference);

    if (data === "PAYMENT_CANCELLED") {
      if (router.canGoBack()) router.back();
      else router.replace("/(root)/(tabs)");
    }

    if (data === "PAYMENT_FAILED") {
      router.replace({
        pathname: "/paystack/status",
        params: { status: "failed", message: "Payment failed" },
      });
    }
  };

  const handleShouldStartLoad = (request: any) => {
    const { url } = request;
    if (url === authorizationUrl) return true;

    if (
      url.includes("checkout.paystack.com") ||
      url.includes("standard.paystack.co")
    ) {
      handleVerify(reference);
      return true;
    }

    if (
      url.includes("cancel") ||
      url.includes("abort") ||
      url.includes("close") ||
      url.includes("standard.paystack.co/close")
    ) {
      router.back();
      return false;
    }

    return true;
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  // ─── UI ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-background-brandDark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-background-dark-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center gap-2"
        >
          <ArrowLeft color="white" size={20} />
          <View>
            <Text className="font-PoppinsMedium text-foreground-dark text-base">
              {isCardLink ? "Link Debit Card" : "Fund Your Account"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View className="h-[3px] bg-gray-200 dark:bg-[#2A2D3A]">
        <Animated.View
          style={{ width: progressWidth }}
          className="h-[3px] bg-emerald-500 rounded-r-full"
        />
      </View>

      {/* Status Strip */}
      {isLoading && (
        <View className="flex flex-row items-center gap-1 px-4 py-2 bg-emerald-50/50 dark:bg-emerald-900/10">
          <ShieldCheck size={15} color="#10B981" />
          <Text className="text-[12px] mt-1 font-PoppinsRegular text-emerald-500">
            {statusText}
          </Text>
        </View>
      )}

      {/* Card-link context banner */}
      {isCardLink && !isLoading && (
        <View className="px-4 py-2 bg-blue-50 dark:bg-blue-900/10">
          <Text className="text-[11px] font-PoppinsRegular text-blue-500 text-center">
            A refundable charge of ₦50 will be made to verify your card.
          </Text>
        </View>
      )}

      {/* WebView */}
      <WebView
        source={{ uri: authorizationUrl }}
        className="flex-1 bg-white dark:bg-[#0F1117]"
        onLoadProgress={handleLoadProgress}
        onLoadEnd={handleLoadEnd}
        javaScriptEnabled={true}
        injectedJavaScript={injectedJS}
        onMessage={handleMessage}
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        setSupportMultipleWindows={false}
        originWhitelist={["*"]}
      />
    </SafeAreaView>
  );
}
