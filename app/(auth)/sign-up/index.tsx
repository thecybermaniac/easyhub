import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import { images } from "@/constants";
import useSignUpStore from "@/store/sign-up";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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

interface SignUpProps {
  phoneNumber: string;
  invitationCode?: string;
}

const SignUp = () => {
  const [checked, setChecked] = useState(false);
  const [user, setUser] = useState<SignUpProps | null>(null);
  const colorScheme = useColorScheme();
  const { setUserData } = useSignUpStore();
  const isDarkMode = colorScheme === "dark";

  function onCheckedChange(checked: boolean) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setChecked(checked);
  }

  function handleNext() {
    Keyboard.dismiss();
    if (user) {
      setUserData(user);
    }
    setUser(null);
    setChecked(false);
    router.push("/(auth)/sign-up/verify-phoneNumber");
  }

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="py-10 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Register
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Get an EasyHub account
          </Text>

          <View className="mt-10">
            <View className="relative">
              <View className="flex flex-row items-center gap-2 absolute top-2 left-3 z-10">
                <Image
                  source={images.flag}
                  className="w-8 h-8"
                  resizeMode="contain"
                />
                <Text className="text-base font-PoppinsMedium dark:text-primary-foreground">
                  +234
                </Text>
              </View>
              <Separator
                orientation="vertical"
                className="absolute top-3 left-24 h-6 z-10"
              />
              <Input
                key={colorScheme}
                placeholder="Enter your Mobile No."
                keyboardType="numeric"
                maxLength={11}
                className="pl-28"
                placeholderPosition="lg"
                value={user?.phoneNumber}
                onChange={(e) => {
                  // Remove any non-digit characters
                  const digitsOnly = e.nativeEvent.text.replace(/\D/g, "");

                  setUser({
                    phoneNumber: digitsOnly,
                    invitationCode: user?.invitationCode,
                  });
                }}
              />
              <Accordion type="single" collapsible>
                <AccordionItem value="item-1" className="mt-4">
                  <AccordionTrigger>
                    <View className="flex flex-row items-center gap-2">
                      <Ionicons
                        name="mail"
                        size={18}
                        color={isDarkMode ? "white" : "black"}
                      />
                      <Text className="font-PoppinsRegular dark:text-primary-foreground mt-1">
                        Have an invitation code?
                      </Text>
                    </View>
                  </AccordionTrigger>
                  <AccordionContent className="px-2">
                    <Input
                      placeholder="Enter referral code (Optional)"
                      className="h-10 text-sm font-PoppinsRegular"
                      maxLength={20}
                      value={user?.invitationCode}
                      onChange={(e) =>
                        setUser({
                          phoneNumber: user?.phoneNumber || "",
                          invitationCode: e.nativeEvent.text,
                        })
                      }
                    />
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </View>
            <View className="absolute top-60 left-0 right-0">
              <Button
                size="lg"
                onPress={handleNext}
                disabled={
                  !checked ||
                  user?.phoneNumber.length! < 10 ||
                  user?.phoneNumber.length! > 11
                }
              >
                <RText className="font-PoppinsSemiBold">Next</RText>
              </Button>
              <View className="flex-row justify-center mt-4 items-center gap-2 px-5">
                <Checkbox
                  aria-labelledby="terms-checkbox"
                  id="terms-checkbox"
                  checked={checked}
                  onCheckedChange={onCheckedChange}
                />
                <Label
                  nativeID="terms-checkbox"
                  htmlFor="terms-checkbox"
                  className="font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 leading-5"
                >
                  I have read, understood, and agree to the{" "}
                  <Text
                    onPress={() => console.log("Terms of Service pressed")}
                    className="text-primary dark:text-primary-foreground underline"
                  >
                    Terms of Service
                  </Text>{" "}
                  and{" "}
                  <Text
                    onPress={() => console.log("Privacy Policy pressed")}
                    className="text-primary dark:text-primary-foreground underline"
                  >
                    Privacy Policy
                  </Text>
                </Label>
              </View>
              <TouchableOpacity activeOpacity={0.7} className="mx-auto">
                <Text
                  onPress={() => router.push("/(auth)/sign-in")}
                  className="text-primary dark:text-primary-foreground font-PoppinsMedium underline mt-20 text-center text-base"
                >
                  Login Instead
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignUp;
