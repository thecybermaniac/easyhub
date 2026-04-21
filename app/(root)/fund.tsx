import { icons, images } from "@/constants";
import {
  depositMethodCategories,
  popularDepositMethods,
} from "@/constants/data";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { router } from "expo-router";
import { ArrowLeft, ChevronRight, HelpCircle } from "lucide-react-native";
import React from "react";
import {
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Fund = () => {
  const { user } = useUserStore();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const getImageSource = (imageName: string, isDark: boolean): any => {
    const key = isDark && imageName !== "opay" ? `${imageName}Dark` : imageName;

    return (
      images[key as keyof typeof images] ??
      images[imageName as keyof typeof images]
    );
  };

  const getIconSource = (iconName: string) => {
    return icons[iconName as keyof typeof icons] ?? icons.smartphone;
  };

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
            <Text className="font-PoppinsSemiBold dark:text-primary-foreground text-base">
              Deposit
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
          <View className="mt-6">
            <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsMedium mb-2">
              Popular deposit methods
            </Text>
            <FlatList
              data={popularDepositMethods}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  key={item.name}
                  className="bg-white dark:bg-background-brandDark py-2 w-28 rounded-xl shadow-sm h-14"
                  onPress={() =>
                    router.push(
                      `/(root)/fund-detail?category=${item.href.category}&tab=${item.href.tab}`,
                    )
                  }
                >
                  <Image
                    source={getImageSource(item.image, isDarkMode)}
                    resizeMode="contain"
                    className={cn(
                      "h-10 mx-auto",
                      item.name === "opay" ? "w-12" : "w-20",
                    )}
                  />
                </TouchableOpacity>
              )}
              horizontal
              contentContainerStyle={{
                gap: 4,
                backgroundColor: "transparent",
                padding: 5,
              }}
              showsHorizontalScrollIndicator={false}
            />
          </View>
          <View className="mt-6">
            <Text className="dark:text-primary-foreground/50 text-foregroundMuted font-PoppinsMedium">
              Choose your preferred deposit method
            </Text>
            <View className="flex flex-col mt-2 gap-4">
              {depositMethodCategories.map((cat, index) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  key={index}
                  className="py-2 flex flex-row justify-between items-center"
                  style={{
                    borderBottomWidth: 0.3,
                    borderBottomColor: "#595F67",
                  }}
                  onPress={() =>
                    router.push(`/(root)/fund-detail?category=${cat.link}`)
                  }
                >
                  <View className="flex flex-row gap-6 items-center">
                    <Image
                      source={getIconSource(cat.icon)}
                      resizeMode="contain"
                      className="w-6 h-6"
                    />
                    <Text className="dark:text-primary-foreground capitalize font-PoppinsMedium text-base">
                      {cat.label}
                    </Text>
                  </View>
                  <ChevronRight color="#595F67" size={20} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Fund;
