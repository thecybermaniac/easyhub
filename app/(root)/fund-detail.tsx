import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text as RText } from "@/components/ui/text";
import { images } from "@/constants";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, HelpCircle } from "lucide-react-native";
import React, { useState } from "react";
import {
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FundDetail = () => {
  const { category, tab } = useLocalSearchParams();
  const { user } = useUserStore();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [tabValue, setTabValue] = useState((tab as string) ?? "opay");
  const [amount, setAmount] = useState("");
  const showWalletTab = tab || category === "digital wallet";

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark">
      <ScrollView className="h-full">
        <View className="flex flex-row justify-between items-center p-4 bg-white dark:bg-background-brandDark">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color={isDarkMode ? "white" : "black"} size={20} />
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base capitalize">
              {category}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <HelpCircle size={20} color={isDarkMode ? "white" : "black"} />
          </TouchableOpacity>
        </View>
        <View className="p-5">
          <View className="bg-primary dark:bg-primary-foreground p-4 rounded-xl flex flex-row justify-between items-center">
            <View>
              <Text className="font-PoppinsMedium text-primary-foreground/50 dark:text-foregroundMuted">
                Account Balance
              </Text>
              <Text className="text-xl font-RobotoBold text-primary-foreground dark:text-primary tracking-wider">
                ₦{Number(user?.balance || 0).toFixed(2)}
              </Text>
            </View>
            <Image
              source={isDarkMode ? images.logoMini : images.logoMiniDark}
              resizeMode="contain"
              className="w-10 h-10"
            />
          </View>
          {showWalletTab && (
            <>
              <Tabs
                value={tabValue}
                onValueChange={setTabValue}
                className="w-[400px] mt-6"
              >
                <TabsList>
                  <TabsTrigger value="opay">
                    <RText>Opay</RText>
                  </TabsTrigger>
                  <TabsTrigger value="palmpay">
                    <RText>Palmpay</RText>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Card className="mt-5 relative">
                <CardHeader className="flex flex-row justify-between items-center bg-white dark:bg-background-brandDark absolute top-0 right-0 left-0 rounded-t-xl h-20">
                  <Image
                    source={
                      tabValue === "opay"
                        ? images.opay
                        : isDarkMode
                          ? images.palmpayDark
                          : images.palmpay
                    }
                    resizeMode="contain"
                    className={cn("h-8", tabValue === "opay" ? "w-16" : "w-24")}
                  />
                  <CardDescription className="font-PoppinsRegular dark:text-primary-foreground">
                    Instant Credit
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-24">
                  <View>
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
                    <Button size="lg" className="mt-4" disabled={!amount}>
                      <RText className="uppercase font-PoppinsSemiBold">
                        continue
                      </RText>
                    </Button>
                  </View>
                  <Text className="dark:text-primary-foreground text-center font-PoppinsRegular text-xs mt-8">
                    Click to securely complete your payment with{" "}
                    <Text className="font-PoppinsSemiBold capitalize">
                      {tabValue}
                    </Text>
                  </Text>
                </CardContent>
              </Card>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default FundDetail;
