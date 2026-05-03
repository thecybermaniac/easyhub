import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, ShieldCheck } from "lucide-react-native";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

export default function PaystackWebViewScreen() {
  const { authorizationUrl, reference, amount } = useLocalSearchParams<{
    authorizationUrl: string;
    reference: string;
    amount: string;
  }>();

  const { user } = useUser();
  const { user: dbUser, setUser } = useUserStore();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusText, setStatusText] = useState("Connecting securely...");
  const progressAnim = useRef(new Animated.Value(0)).current;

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

  const handleVerify = useCallback(
    async (ref: string) => {
      if (isVerifying) return;
      setIsVerifying(true);

      try {
        setStatusText("Verifying payment...");
        setIsLoading(true);

        const response = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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

        const depositAmount = result.transaction.amount;
        const currentBalance = parseFloat(dbUser?.balance ?? "0");
        const newBalance = currentBalance + depositAmount;

        await db.updateRow({
          databaseId: appwriteConfig.dbId,
          tableId: "users",
          rowId: user!.id,
          data: { balance: newBalance.toString() },
        });

        setUser((prev) =>
          prev ? { ...prev, balance: newBalance.toString() } : prev,
        );

        router.replace({
          pathname: "/paystack/status",
          params: { status: "success", amount: depositAmount.toString() },
        });
      } catch (err) {
        router.replace({
          pathname: "/paystack/status",
          params: { status: "failed", message: "Verification error" },
        });
      } finally {
        setIsVerifying(false);
      }
    },
    [dbUser, user, setUser],
  );

  const injectedJS = `
  (function() {
    const check = setInterval(function() {
      const bodyText = document.body.innerText.toLowerCase();
      if (bodyText.includes("payment successful") || bodyText.includes("transaction successful")) {
        window.ReactNativeWebView.postMessage("PAYMENT_SUCCESS");
        clearInterval(check);
      }
    }, 1000);

    document.addEventListener('click', function(e) {
      const target = e.target;
      const buttonText = (target.innerText || target.value || "").toLowerCase().trim();
      if (buttonText === 'cancel' || buttonText === 'cancel payment' || buttonText === 'cancel transaction') {
        window.ReactNativeWebView.postMessage("PAYMENT_CANCELLED");
      }
    }, true);
  })();
  true;
`;

  const handleMessage = (event: any) => {
    const data = event.nativeEvent.data;

    if (data === "PAYMENT_SUCCESS") {
      handleVerify(reference);
    }

    if (data === "PAYMENT_CANCELLED") {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(root)/(tabs)");
      }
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

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-background-brandDark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-background-dark">
        <TouchableOpacity
          onPress={() => router.replace("/(root)/(tabs)")}
          className="flex-row items-center gap-2"
        >
          <ArrowLeft color={isDarkMode ? "#FFFFFF" : "#0F1117"} size={20} />
          <View>
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
              Fund Your Account
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Progress Bar Container */}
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
