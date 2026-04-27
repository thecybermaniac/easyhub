import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import { images } from "@/constants";
import { appwriteConfig, db } from "@/lib/appwrite/config";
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
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { PaystackProvider, usePaystack } from "react-native-paystack-webview";
import { SafeAreaView } from "react-native-safe-area-context";

const PAYSTACK_PUBLIC_KEY = process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY!; // 🔑 replace with your key
const CUSTOMER_EMAIL = "customer@example.com"; // pull from your auth/user context

const Fund = () => {
  const { user } = useUser();
  const { user: dbUser, setUser } = useUserStore();
  const [userVerified, setUserVerified] = useState(false);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const { popup } = usePaystack();

  const handleCopy = () => {
    Clipboard.setStringAsync(
      "Chinedum Harrison Ehiogu\n9043055140\nMoniepoint MFB",
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  console.log(user?.id);

  const handleContinue = () => {
    popup.checkout({
      email: CUSTOMER_EMAIL,
      amount: parseFloat(amount),
      onSuccess: async (res) => {
        console.log("[fund] Paystack success:", res.reference);
        try {
          // ── Step 1: Verify payment server-side ─────────────────
          const response = await fetch("/api/paystack/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference: res.reference }),
          });

          const result = await response.json();

          if (!result.success) {
            console.error("[fund] Verification failed:", result.message);
            return;
          }

          const depositAmount = result.transaction.amount;
          console.log("[fund] Verified deposit:", depositAmount);

          // ── Step 2: Update balance client-side via Appwrite ────
          const currentBalance = parseFloat(dbUser?.balance ?? "0");
          const newBalance = currentBalance + depositAmount;

          await db.updateRow({
            databaseId: appwriteConfig.dbId,
            tableId: "users",
            rowId: user!.id,
            data: { balance: newBalance.toString() },
          });

          // ── Step 3: Update local store & navigate ──────────────
          setUser({ ...dbUser!, balance: newBalance.toString() });
          console.log(
            "[fund] Balance updated:",
            currentBalance,
            "→",
            newBalance,
          );
          router.replace("/");
        } catch (err) {
          console.error("[fund] Error:", err);
        }
      },
      onCancel: () => {
        console.log("[fund] Payment cancelled");
      },
    });
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark">
      <ScrollView className="h-full">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-brandDark">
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
              <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsMedium mb-2">
                Bank Transfer Information
              </Text>
              <View className="bg-primary dark:bg-primary-foreground p-4 rounded-xl flex flex-row justify-between items-center">
                <View>
                  <Text className="text-xl font-RobotoBold text-primary-foreground dark:text-primary tracking-wider">
                    9043055140 | Moniepoint
                  </Text>
                  <Text className="font-PoppinsMedium text-primary-foreground/50 dark:text-foregroundMuted">
                    Chinedum Harrison Ehiogu
                  </Text>
                </View>
                <TouchableOpacity onPress={handleCopy} className="p-2">
                  {copied ? (
                    <CheckIcon size={18} color="green" />
                  ) : (
                    <CopyIcon
                      size={18}
                      color={isDarkMode ? "black" : "white"}
                    />
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text className="dark:text-primary-foreground text-lg font-PoppinsMedium">
                Virtual Account
              </Text>
              <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsMedium">
                Setup a virtual account for EasyHub deposits. This makes it
                easier to fund your account.
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                className="flex flex-row justify-between items-center bg-background-brandDark p-4 rounded-xl mt-2"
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

          {/* Amount + Paystack */}
          <View className="mt-6">
            <Text className="text-foregroundMuted dark:text-primary-foreground/50 font-PoppinsMedium mb-1">
              Amount to deposit ($)
            </Text>
            <Input
              placeholder="0.00"
              placeholderClassName="text-2xl font-PoppinsSemiBold"
              className="text-2xl font-PoppinsSemiBold"
              value={amount}
              onChange={(e) => setAmount(e.nativeEvent.text)}
              keyboardType="number-pad"
            />

            <Button
              size="lg"
              className="mt-4"
              disabled={!amount}
              onPress={handleContinue}
            >
              <RText className="uppercase font-PoppinsSemiBold">continue</RText>
            </Button>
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
};

export default function FundScreen() {
  return (
    <PaystackProvider publicKey={PAYSTACK_PUBLIC_KEY}>
      <Fund />
    </PaystackProvider>
  );
}
