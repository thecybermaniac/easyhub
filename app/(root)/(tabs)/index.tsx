import TranxCard from "@/components/TranxCard";
import { images } from "@/constants";
import { services, transactions } from "@/constants/data";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Bell, ChevronRight, LayoutGrid } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SLIDE_WIDTH = SCREEN_WIDTH - 40;
const SLIDE_HEIGHT = 120;
const AUTO_SCROLL_INTERVAL = 3000;

const promoSlides = [
  {
    id: "1",
    bg: "#FFD6E0",
    label: "50% OFF",
    title: "Summer special deal",
    subtitle: "Get discount for every transaction",
    accent: "#E91E63",
  },
  {
    id: "2",
    bg: "#D6F0FF",
    label: "NEW",
    title: "Instant transfers",
    subtitle: "Send money in under 3 seconds",
    accent: "#1565C0",
  },
  {
    id: "3",
    bg: "#DFF5E1",
    label: "EARN",
    title: "Refer & earn ₦500",
    subtitle: "Invite friends and get rewarded",
    accent: "#2E7D32",
  },
];

const PromoSlider = ({ isDarkMode }: { isDarkMode: boolean }) => {
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const dotWidths = useRef(
    promoSlides.map((_, i) => new Animated.Value(i === 0 ? 16 : 6)),
  ).current;

  const animateDots = (nextIndex: number) => {
    const animations = dotWidths.map((anim, i) =>
      Animated.spring(anim, {
        toValue: i === nextIndex ? 16 : 6,
        useNativeDriver: false,
        speed: 20,
        bounciness: 0,
      }),
    );
    Animated.parallel(animations).start();
  };

  const scrollToIndex = (index: number) => {
    flatListRef.current?.scrollToOffset({
      offset: index * SLIDE_WIDTH,
      animated: true,
    });
    setActiveIndex(index);
    animateDots(index);
  };

  const startAutoScroll = () => {
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % promoSlides.length;
        scrollToIndex(next);
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
  };

  const stopAutoScroll = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, []);

  const onMomentumScrollEnd = (e: any) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH);
    setActiveIndex(newIndex);
    animateDots(newIndex);
  };

  return (
    <View style={{ marginTop: 16 }}>
      <View style={{ borderRadius: 12, overflow: "hidden" }}>
        <FlatList
          ref={flatListRef}
          data={promoSlides}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={SLIDE_WIDTH}
          decelerationRate="fast"
          onMomentumScrollEnd={onMomentumScrollEnd}
          onScrollBeginDrag={stopAutoScroll}
          onScrollEndDrag={startAutoScroll}
          getItemLayout={(_, index) => ({
            length: SLIDE_WIDTH,
            offset: SLIDE_WIDTH * index,
            index,
          })}
          renderItem={({ item }) => (
            <TouchableOpacity activeOpacity={0.9}>
              <View
                style={{
                  width: SLIDE_WIDTH,
                  height: SLIDE_HEIGHT,
                  backgroundColor: item.bg,
                  padding: 16,
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    backgroundColor: item.accent,
                    alignSelf: "flex-start",
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 6,
                    marginBottom: 6,
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 11,
                      fontFamily: "Poppins-SemiBold",
                      letterSpacing: 0.5,
                    }}
                  >
                    {item.label}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Poppins-SemiBold",
                    color: "#111",
                    marginBottom: 2,
                  }}
                >
                  {item.title}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: "Poppins-Regular",
                    color: "#444",
                  }}
                >
                  {item.subtitle}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
};

const HomeScreen = () => {
  const { user } = useUserStore();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const getUserName = (name: string | undefined) => {
    return name?.split(" ")[0] || "User";
  };

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark">
      <ScrollView className="h-full px-5">
        <View className="flex flex-row justify-between items-center">
          <Image
            source={isDarkMode ? images.logoDark : images.logo}
            resizeMode="contain"
            className="w-24 h-20"
          />
          <TouchableOpacity activeOpacity={0.8}>
            <Bell color={isDarkMode ? "white" : "black"} />
          </TouchableOpacity>
        </View>

        <View className="flex flex-row justify-between items-center mt-2">
          <View>
            <Text className="text-foreground dark:text-primary-foreground text-2xl font-PoppinsSemiBold">
              Hey, {getUserName(user?.name)}
            </Text>
            <Text className="text-foregroundMuted dark:text-primary-foreground/50 text-base font-PoppinsRegular">
              Your wallet balance
            </Text>
          </View>
          <Text className="text-foreground dark:text-primary-foreground text-3xl font-RobotoBold tracking-wider">
            ₦{Number(user?.balance || 0).toLocaleString()}.00
          </Text>
        </View>

        <View className="w-full bg-primary dark:bg-primary-foreground mt-4 rounded-xl flex flex-row p-6 justify-around">
          <TouchableOpacity
            className="flex flex-col items-center gap-1"
            activeOpacity={0.8}
            onPress={() => router.push("/(root)/topup")}
          >
            <Ionicons
              name="add-circle-outline"
              size={28}
              color={isDarkMode ? "black" : "white"}
            />
            <Text className="font-PoppinsSemiBold text-primary-foreground dark:text-foreground">
              Top Up
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex flex-col items-center gap-1"
            activeOpacity={0.8}
          >
            <Ionicons
              name="sync"
              size={28}
              color={isDarkMode ? "black" : "white"}
            />
            <Text className="font-PoppinsSemiBold text-primary-foreground dark:text-foreground">
              Convert
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex flex-col items-center gap-1"
            activeOpacity={0.8}
            onPress={() => router.push("/(root)/fund")}
          >
            <Ionicons
              name="cash"
              size={28}
              color={isDarkMode ? "black" : "white"}
            />
            <Text className="font-PoppinsSemiBold text-primary-foreground dark:text-foreground">
              Fund
            </Text>
          </TouchableOpacity>
        </View>

        <View className="w-full bg-white dark:bg-background-brandDark mt-4 rounded-xl flex flex-col justify-center items-center flex-wrap p-6 gap-y-6 gap-x-9 h-44">
          {services.map(({ title, icon }, index) => (
            <TouchableOpacity
              key={index}
              className="flex flex-col items-center gap-1 w-18"
              activeOpacity={0.8}
            >
              <Ionicons
                name={icon as any}
                size={20}
                color={isDarkMode ? "white" : "black"}
              />
              <Text className="font-PoppinsMedium text-foreground dark:text-primary-foreground capitalize">
                {title}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            className="flex flex-col items-center gap-1 w-18"
            activeOpacity={0.8}
          >
            <LayoutGrid size={20} color={isDarkMode ? "white" : "black"} />
            <Text className="font-PoppinsMedium text-foreground dark:text-primary-foreground capitalize">
              More
            </Text>
          </TouchableOpacity>
        </View>

        <PromoSlider isDarkMode={isDarkMode} />

        <View className="mt-4">
          <View className="flex flex-row justify-between items-center">
            <Text className="text-lg font-IBMPlexSansSemiBold dark:text-primary-foreground">
              Recent Transactions
            </Text>
            <TouchableOpacity>
              <ChevronRight size={18} color={isDarkMode ? "white" : "black"} />
            </TouchableOpacity>
          </View>
          <View className="flex flex-col gap-1 mt-2">
            {transactions.map((tranx, index) => (
              <TranxCard key={index} {...tranx} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
