import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { Separator } from "@/components/ui/separator";
import { images } from "@/constants";
import { useUserStore } from "@/store/user-store";
import { useUser } from "@clerk/expo";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import {
  ArrowLeft,
  CheckIcon,
  ChevronRight,
  CopyIcon,
  HelpCircle,
  User,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Image,
  Keyboard,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FundScreen() {
  const { user } = useUser();
  const { user: dbUser } = useUserStore();
  const [userVerified, setUserVerified] = useState(false);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const customerEmail =
    user?.primaryEmailAddress?.emailAddress ?? "customer@example.com";

  const handleCopy = () => {
    Clipboard.setStringAsync(
      "Chinedum Harrison Ehiogu\n9043055140\nMoniepoint MFB",
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = async () => {
    Keyboard.dismiss();
    if (!amount || parseFloat(amount) <= 0) return;

    setError(null);
    setIsLoading(true);

    try {
      // Initialize transaction server-side → get authorization_url
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: customerEmail,
          amount: parseFloat(amount),
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.message ?? "Failed to initialize payment.");
        return;
      }

      // Navigate to our branded WebView screen, passing URL + reference
      router.push({
        pathname: "/paystack",
        params: {
          authorizationUrl: result.authorization_url,
          reference: result.reference,
          amount,
        },
      });
    } catch (err) {
      console.error("[fund] Initialize error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-brandDark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-dark">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
              Fund Your Account
            </Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <HelpCircle size={20} color={isDarkMode ? "white" : "black"} />
          </TouchableOpacity>
        </View>

        <View className="p-5">
          {/* Bank Transfer Section */}
          {userVerified ? (
            <>
              <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsMedium mb-1">
                Bank Transfer Information
              </Text>
              <View className="bg-white dark:bg-background-dark p-4 rounded flex flex-row justify-between items-center">
                <View>
                  <Text className="text-xl font-RobotoBold text-primary dark:text-primary-foreground tracking-wider">
                    9043055140 | Moniepoint
                  </Text>
                  <Text className="font-PoppinsMedium text-foregroundMuted dark:text-primary-foregroundMuted">
                    Chinedum Harrison Ehiogu
                  </Text>
                </View>
                <TouchableOpacity onPress={handleCopy} className="p-2">
                  {copied ? (
                    <CheckIcon size={18} color="green" />
                  ) : (
                    <CopyIcon size={18} color={isDarkMode ? "white" : "dark"} />
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text className="dark:text-primary-foreground text-lg font-PoppinsMedium">
                Virtual Account
              </Text>
              <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsRegular">
                Setup a virtual account for EasyHub deposits. This makes it
                easier to fund your account.
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                className="flex flex-row justify-between items-center bg-white dark:bg-background-dark p-4 rounded mt-2"
                onPress={() => setUserVerified(true)}
              >
                <View className="flex flex-row gap-4 items-center">
                  <User color="#595F67" />
                  <Text className="dark:text-primary-foreground capitalize font-PoppinsMedium text-base">
                    Setup Virtual Account
                  </Text>
                </View>
                <ChevronRight color="#595F67" size={20} />
              </TouchableOpacity>
            </>
          )}

          <View className="mt-6 flex flex-row justify-center items-center gap-2">
            <Separator className="w-20" />
            <Text className="text-foregroundMuted dark:text-primary-foreground/50 font-PoppinsMedium">
              OR USE OTHER METHODS
            </Text>
            <Separator className="w-20" />
          </View>

          <View className="mt-6">
            <CustomInput
              label="Amount"
              placeholder="0.00"
              value={amount}
              onChangeText={(text) => {
                setAmount(text);
                setError(null);
              }}
              keyboardType="number-pad"
              amountField
            />

            {/* Inline error */}
            {error ? (
              <Text className="text-red-500 font-PoppinsRegular text-xs mt-2">
                {error}
              </Text>
            ) : (
              <Text className="text-xs font-PoppinsRegular text-foregroundMuted dark:text-primary-foregroundMuted mt-2">
                Minimum deposit amount is 100 NGN
              </Text>
            )}

            <CustomButton
              label={isLoading ? "Processing..." : "Deposit"}
              disabled={!amount || isLoading || Number(amount) < 100}
              onPress={handleContinue}
              containerClassName="mt-4 bg-brand rounded"
              textClassName="text-white"
            />
          </View>

          <Text className="dark:text-primary-foreground text-center font-PoppinsRegular text-xs mt-6">
            Click to securely complete your payment.
          </Text>

          <View className="mt-16 flex flex-row justify-center items-center gap-2">
            <Image
              source={isDarkMode ? images.paystackDark : images.paystack}
              resizeMode="contain"
              className="w-32 h-12"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
