import CustomButton from "@/components/CustomButton";
import { Text } from "@/components/ui/text";
import { images } from "@/constants";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, Image, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

const { width, height } = Dimensions.get("window");

// ─── Background ───────────────────────────────────────────────────────────────
export const Background = () => {
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 5000,
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: false,
        }),
      ]),
    ).start();
  }, []);

  const glowOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.85],
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <RadialGradient id="glowTR" cx="80%" cy="10%" r="55%">
            <Stop offset="0%" stopColor="#34d399" stopOpacity="0.18" />
            <Stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowBL" cx="18%" cy="92%" r="50%">
            <Stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.14" />
            <Stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
          </RadialGradient>
        </Defs>
      </Svg>
      <Animated.View
        style={[StyleSheet.absoluteFillObject, { opacity: glowOpacity }]}
      >
        <Svg width={width} height={height}>
          <Ellipse
            cx={width * 0.82}
            cy={height * 0.08}
            rx={width * 0.65}
            ry={height * 0.28}
            fill="url(#glowTR)"
          />
          <Ellipse
            cx={width * 0.16}
            cy={height * 0.92}
            rx={width * 0.6}
            ry={height * 0.24}
            fill="url(#glowBL)"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ─── Illustration — warm charcoal palette ────────────────────────────────────
//
// Phone body: #1a1f1c  (warm charcoal)
// Screen bg:  #111510  (deeper charcoal)
// Cards/rows: #252b25  (lifted charcoal)
// Accents:    #34d399 / #6ee7b7 / #10b981  (inherited emerald — ties it back)
// Border:     #2e3530  (subtle warm stroke)
//
const IllustrationSvg = () => (
  <Svg width={300} height={300} viewBox="0 0 220 220">
    {/* Phone shell */}
    <Rect
      x="55"
      y="20"
      width="110"
      height="180"
      rx="16"
      fill="#1a1f1c"
      stroke="#2e3530"
      strokeWidth="1.5"
    />
    {/* Screen */}
    <Rect x="63" y="36" width="94" height="148" rx="8" fill="#111510" />
    {/* Notch */}
    <Rect x="88" y="24" width="44" height="8" rx="4" fill="#252b25" />

    {/* Row 1 */}
    <Rect x="70" y="50" width="80" height="22" rx="5" fill="#252b25" />
    <Rect
      x="76"
      y="56"
      width="28"
      height="4"
      rx="2"
      fill="#a7f3d0"
      opacity="0.7"
    />
    <Rect
      x="76"
      y="63"
      width="18"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.4"
    />
    <Rect
      x="124"
      y="56"
      width="20"
      height="10"
      rx="3"
      fill="#34d399"
      opacity="0.7"
    />

    {/* Row 2 */}
    <Rect x="70" y="77" width="80" height="22" rx="5" fill="#1e2420" />
    <Rect
      x="76"
      y="83"
      width="24"
      height="4"
      rx="2"
      fill="#a7f3d0"
      opacity="0.6"
    />
    <Rect
      x="76"
      y="90"
      width="16"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.35"
    />
    <Rect
      x="124"
      y="83"
      width="20"
      height="10"
      rx="3"
      fill="#10b981"
      opacity="0.7"
    />

    {/* Row 3 */}
    <Rect
      x="70"
      y="104"
      width="80"
      height="22"
      rx="5"
      fill="#252b25"
      opacity="0.8"
    />
    <Rect
      x="76"
      y="110"
      width="30"
      height="4"
      rx="2"
      fill="#a7f3d0"
      opacity="0.6"
    />
    <Rect
      x="76"
      y="117"
      width="20"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.35"
    />
    <Rect
      x="124"
      y="110"
      width="20"
      height="10"
      rx="3"
      fill="#34d399"
      opacity="0.7"
    />

    {/* Bottom nav bar */}
    <Rect x="70" y="145" width="80" height="28" rx="6" fill="#0f1310" />
    {[85, 110, 135].map((x, i) => (
      <Circle
        key={i}
        cx={x}
        cy={159}
        r={i === 0 ? 6 : 5}
        fill={i === 0 ? "#34d399" : "#1e2420"}
        stroke="#2e3530"
        strokeWidth="1"
      />
    ))}

    {/* Signal badge — top right of phone */}
    <Circle
      cx="175"
      cy="60"
      r="16"
      fill="#1a1f1c"
      stroke="#2e3530"
      strokeWidth="1.2"
    />
    <Circle cx="175" cy="60" r="10" fill="#252b25" />
    <Path
      d="M172 57 L172 63 M175 55 L175 65 M178 57 L178 63"
      stroke="#34d399"
      strokeWidth="1.5"
      strokeLinecap="round"
    />

    {/* Floating accent dots */}
    <Circle cx="45" cy="80" r="3" fill="#6ee7b7" opacity="0.5" />
    <Circle cx="40" cy="130" r="2" fill="#a7f3d0" opacity="0.35" />
    <Circle cx="185" cy="110" r="2.5" fill="#34d399" opacity="0.45" />
  </Svg>
);

// ─── Main component ───────────────────────────────────────────────────────────
const Onboarding = () => (
  <SafeAreaView className="flex-1 bg-background dark:bg-background-dark relative">
    <Background />

    {/* Logo */}
    <View className="absolute top-10 left-0 right-0">
      <Image
        source={images.utill2}
        className="w-24 h-20 mx-auto"
        resizeMode="contain"
      />
    </View>

    {/* Illustration + copy */}
    <View className="flex-1 items-center justify-center px-5">
      <View className="mb-8">
        <IllustrationSvg />
      </View>
      <Text className="text-3xl font-IBMPlexSansSemiBold text-center text-foreground-dark mb-3 leading-10">
        All Your Bills, One Simple App
      </Text>
      <Text className="text-base font-PoppinsRegular text-center text-foreground-muted-dark leading-6">
        From electricity and data to betting and airtime — handle every payment
        without switching between apps.
      </Text>
    </View>

    {/* Footer */}
    <View className="px-6 pb-8">
      <CustomButton
        label="Get Started"
        onPress={() => router.push("/(auth)/sign-up")}
      />
    </View>
  </SafeAreaView>
);

export default Onboarding;
