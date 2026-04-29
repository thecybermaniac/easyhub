import CustomButton from "@/components/CustomButton";
import { Text } from "@/components/ui/text";
import { images } from "@/constants";
import { cn } from "@/lib/utils";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

const { width, height } = Dimensions.get("window");

// ─── Wave-light background ────────────────────────────────────────────────────
export const WaveLightBackground = () => {
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = (anim: Animated.Value, duration: number, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration,
            useNativeDriver: false,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    loop(anim1, 4000, 0);
    loop(anim2, 5000, 800);
    loop(anim3, 6000, 1600);
  }, []);

  const opacity1 = anim1.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.08, 0.18, 0.08],
  });
  const opacity2 = anim2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.06, 0.14, 0.06],
  });
  const opacity3 = anim3.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.04, 0.12, 0.04],
  });
  const scaleY1 = anim1.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.15, 1],
  });
  const scaleY2 = anim2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.1, 1],
  });
  const scaleY3 = anim3.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.2, 1],
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <RadialGradient id="bg1" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#a7f3d0" />
            <Stop offset="100%" stopColor="#065f46" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="bg2" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#6ee7b7" />
            <Stop offset="100%" stopColor="#065f46" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="bg3" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#d1fae5" />
            <Stop offset="100%" stopColor="#065f46" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {[0.25, 0.45, 0.65, 0.8].map((yRatio, i) => (
          <Path
            key={i}
            d={`M0,${height * yRatio} Q${width * 0.25},${height * (yRatio - 0.05)} ${width * 0.5},${height * (yRatio + 0.02)} T${width},${height * (yRatio - 0.01)}`}
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="1"
            strokeOpacity={0.12 - i * 0.015}
          />
        ))}
      </Svg>
      {[
        {
          opacity: opacity1,
          scaleY: scaleY1,
          cx: 0.2,
          cy: 0.15,
          rx: 0.5,
          ry: 0.18,
          fill: "url(#bg1)",
        },
        {
          opacity: opacity2,
          scaleY: scaleY2,
          cx: 0.8,
          cy: 0.5,
          rx: 0.55,
          ry: 0.2,
          fill: "url(#bg2)",
        },
        {
          opacity: opacity3,
          scaleY: scaleY3,
          cx: 0.5,
          cy: 0.85,
          rx: 0.6,
          ry: 0.15,
          fill: "url(#bg3)",
        },
      ].map((blob, i) => (
        <Animated.View
          key={i}
          style={[
            StyleSheet.absoluteFillObject,
            { opacity: blob.opacity, transform: [{ scaleY: blob.scaleY }] },
          ]}
        >
          <Svg width={width} height={height}>
            <Ellipse
              cx={width * blob.cx}
              cy={height * blob.cy}
              rx={width * blob.rx}
              ry={height * blob.ry}
              fill={blob.fill}
            />
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
};

// ─── Slide 1: Phone bill dashboard ───────────────────────────────────────────
const SlideOneSvg = () => (
  <Svg width={220} height={220} viewBox="0 0 220 220">
    <Rect
      x="55"
      y="20"
      width="110"
      height="180"
      rx="16"
      fill="#064e3b"
      stroke="#34d399"
      strokeWidth="2"
    />
    <Rect x="63" y="36" width="94" height="148" rx="8" fill="#065f46" />
    <Rect x="88" y="24" width="44" height="8" rx="4" fill="#047857" />
    <Rect
      x="70"
      y="50"
      width="80"
      height="22"
      rx="5"
      fill="#059669"
      opacity="0.9"
    />
    <Rect x="76" y="56" width="28" height="4" rx="2" fill="#a7f3d0" />
    <Rect
      x="76"
      y="63"
      width="18"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.6"
    />
    <Rect
      x="124"
      y="56"
      width="20"
      height="10"
      rx="3"
      fill="#34d399"
      opacity="0.8"
    />
    <Rect
      x="70"
      y="77"
      width="80"
      height="22"
      rx="5"
      fill="#047857"
      opacity="0.85"
    />
    <Rect x="76" y="83" width="24" height="4" rx="2" fill="#a7f3d0" />
    <Rect
      x="76"
      y="90"
      width="16"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.6"
    />
    <Rect
      x="124"
      y="83"
      width="20"
      height="10"
      rx="3"
      fill="#10b981"
      opacity="0.8"
    />
    <Rect
      x="70"
      y="104"
      width="80"
      height="22"
      rx="5"
      fill="#059669"
      opacity="0.7"
    />
    <Rect x="76" y="110" width="30" height="4" rx="2" fill="#a7f3d0" />
    <Rect
      x="76"
      y="117"
      width="20"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.6"
    />
    <Rect
      x="124"
      y="110"
      width="20"
      height="10"
      rx="3"
      fill="#34d399"
      opacity="0.8"
    />
    <Rect x="70" y="145" width="80" height="28" rx="6" fill="#043927" />
    {[85, 110, 135].map((x, i) => (
      <Circle
        key={i}
        cx={x}
        cy={159}
        r={i === 0 ? 6 : 5}
        fill={i === 0 ? "#34d399" : "#065f46"}
        stroke="#6ee7b7"
        strokeWidth="1"
      />
    ))}
    <Circle
      cx="175"
      cy="60"
      r="16"
      fill="#065f46"
      stroke="#34d399"
      strokeWidth="1.5"
    />
    <Circle cx="175" cy="60" r="10" fill="#059669" />
    <Path
      d="M172 57 L172 63 M175 55 L175 65 M178 57 L178 63"
      stroke="#a7f3d0"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Circle cx="45" cy="80" r="3" fill="#6ee7b7" opacity="0.7" />
    <Circle cx="40" cy="130" r="2" fill="#a7f3d0" opacity="0.5" />
    <Circle cx="185" cy="110" r="2.5" fill="#34d399" opacity="0.6" />
  </Svg>
);

// ─── Slide 2: Phone with floating notification cards ──────────────────────────
const SlideTwoSvg = () => (
  <Svg width={220} height={220} viewBox="0 0 220 220">
    <Rect
      x="70"
      y="36"
      width="80"
      height="148"
      rx="14"
      fill="#064e3b"
      stroke="#34d399"
      strokeWidth="1.5"
    />
    <Rect x="77" y="50" width="66" height="118" rx="8" fill="#065f46" />
    <Rect x="95" y="40" width="30" height="6" rx="3" fill="#047857" />
    <Rect
      x="84"
      y="60"
      width="52"
      height="4"
      rx="2"
      fill="#34d399"
      opacity="0.3"
    />
    <Rect
      x="84"
      y="68"
      width="38"
      height="3"
      rx="1.5"
      fill="#6ee7b7"
      opacity="0.2"
    />
    <Rect
      x="100"
      y="158"
      width="20"
      height="3"
      rx="1.5"
      fill="#34d399"
      opacity="0.5"
    />
    {/* Notification 1 — Data (top left) */}
    <Rect
      x="2"
      y="14"
      width="108"
      height="40"
      rx="10"
      fill="#059669"
      stroke="#a7f3d0"
      strokeWidth="0.8"
      strokeOpacity="0.5"
    />
    <Circle cx="19" cy="34" r="10" fill="#047857" />
    <SvgText
      x="19"
      y="39"
      textAnchor="middle"
      fontSize="10"
      fill="#a7f3d0"
      fontFamily="IBMPlexSans-SemiBold"
    >
      D
    </SvgText>
    <SvgText
      x="34"
      y="29"
      fontSize="9"
      fill="#d1fae5"
      fontFamily="IBMPlexSans-SemiBold"
    >
      Data Purchased
    </SvgText>
    <SvgText
      x="34"
      y="41"
      fontSize="8"
      fill="#6ee7b7"
      fontFamily="Poppins-Regular"
      opacity="0.85"
    >
      1GB · MTN · ₦230
    </SvgText>
    {/* Notification 2 — Electricity (mid right) */}
    <Rect
      x="110"
      y="88"
      width="108"
      height="40"
      rx="10"
      fill="#047857"
      stroke="#a7f3d0"
      strokeWidth="0.8"
      strokeOpacity="0.5"
    />
    <Circle cx="127" cy="108" r="10" fill="#064e3b" />
    <SvgText
      x="127"
      y="113"
      textAnchor="middle"
      fontSize="11"
      fill="#fcd34d"
      fontFamily="IBMPlexSans-SemiBold"
    >
      ⚡
    </SvgText>
    <SvgText
      x="142"
      y="104"
      fontSize="9"
      fill="#d1fae5"
      fontFamily="IBMPlexSans-SemiBold"
    >
      Bill Paid
    </SvgText>
    <SvgText
      x="142"
      y="116"
      fontSize="8"
      fill="#6ee7b7"
      fontFamily="Poppins-Regular"
      opacity="0.85"
    >
      Electricity · ₦5,000
    </SvgText>
    {/* Notification 3 — Cash (bottom left) */}
    <Rect
      x="2"
      y="164"
      width="108"
      height="40"
      rx="10"
      fill="#065f46"
      stroke="#34d399"
      strokeWidth="0.8"
      strokeOpacity="0.6"
    />
    <Circle cx="19" cy="184" r="10" fill="#059669" />
    <SvgText
      x="19"
      y="189"
      textAnchor="middle"
      fontSize="11"
      fill="#a7f3d0"
      fontFamily="IBMPlexSans-SemiBold"
    >
      ₦
    </SvgText>
    <SvgText
      x="34"
      y="180"
      fontSize="9"
      fill="#d1fae5"
      fontFamily="IBMPlexSans-SemiBold"
    >
      Cash Received
    </SvgText>
    <SvgText
      x="34"
      y="192"
      fontSize="8"
      fill="#6ee7b7"
      fontFamily="Poppins-Regular"
      opacity="0.85"
    >
      Airtime → ₦1,840
    </SvgText>
    <Circle cx="170" cy="22" r="3" fill="#6ee7b7" opacity="0.55" />
    <Circle cx="205" cy="70" r="2.5" fill="#34d399" opacity="0.5" />
    <Circle cx="8" cy="120" r="2" fill="#a7f3d0" opacity="0.4" />
    <Circle cx="195" cy="175" r="3" fill="#6ee7b7" opacity="0.4" />
  </Svg>
);

// ─── Slide 3: Security shield ─────────────────────────────────────────────────
const SlideThreeSvg = () => (
  <Svg width={220} height={220} viewBox="0 0 220 220">
    <Path
      d="M110 28 L168 52 L168 110 Q168 158 110 192 Q52 158 52 110 L52 52 Z"
      fill="#043927"
      stroke="#34d399"
      strokeWidth="2"
    />
    <Path
      d="M110 44 L154 63 L154 110 Q154 148 110 174 Q66 148 66 110 L66 63 Z"
      fill="#065f46"
      opacity="0.9"
    />
    <Path
      d="M88 110 L103 126 L134 94"
      fill="none"
      stroke="#34d399"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Rect x="100" y="70" width="20" height="16" rx="3" fill="#059669" />
    <Path
      d="M105 70 Q105 62 115 62 Q125 62 125 70"
      fill="none"
      stroke="#6ee7b7"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <Circle cx="115" cy="78" r="3" fill="#a7f3d0" />
    <Rect
      x="158"
      y="52"
      width="36"
      height="18"
      rx="9"
      fill="#059669"
      opacity="0.85"
    />
    <Circle cx="168" cy="61" r="4" fill="#34d399" />
    <Rect x="175" y="58" width="14" height="3" rx="1.5" fill="#a7f3d0" />
    <Rect
      x="175"
      y="63"
      width="10"
      height="2.5"
      rx="1.25"
      fill="#6ee7b7"
      opacity="0.6"
    />
    <Rect
      x="26"
      y="130"
      width="36"
      height="18"
      rx="9"
      fill="#047857"
      opacity="0.85"
    />
    <Circle cx="36" cy="139" r="4" fill="#10b981" />
    <Rect x="43" y="136" width="14" height="3" rx="1.5" fill="#a7f3d0" />
    <Rect
      x="43"
      y="141"
      width="10"
      height="2.5"
      rx="1.25"
      fill="#6ee7b7"
      opacity="0.6"
    />
    <Circle cx="48" cy="60" r="3" fill="#6ee7b7" opacity="0.6" />
    <Circle cx="176" cy="158" r="2.5" fill="#34d399" opacity="0.5" />
    <Circle cx="192" cy="80" r="2" fill="#a7f3d0" opacity="0.4" />
    <Circle cx="30" cy="175" r="2" fill="#6ee7b7" opacity="0.4" />
  </Svg>
);

// ─── Slides data ──────────────────────────────────────────────────────────────
const slides = [
  {
    key: "bills",
    Illustration: SlideOneSvg,
    title: "All Your Bills, One Simple App",
    subtitle:
      "From electricity and data to betting and airtime — handle every payment without switching between apps.",
  },
  {
    key: "services",
    Illustration: SlideTwoSvg,
    title: "Every Service, Always Cheaper",
    subtitle:
      "Get the best rates on data, airtime, and utilities. No hidden charges, no surprises — just real savings on every transaction.",
  },
  {
    key: "secure",
    Illustration: SlideThreeSvg,
    title: "Your Money Stays Yours",
    subtitle:
      "Bank-grade encryption and two-factor authentication keep every transaction private, verified, and fully protected.",
  },
];

// ─── Dot indicator ────────────────────────────────────────────────────────────
const Indicator = ({ total, active }: { total: number; active: number }) => (
  <View className="flex-row gap-1.5 justify-center">
    {Array.from({ length: total }).map((_, i) => (
      <View
        key={i}
        style={{ width: i === active ? 24 : 6 }}
        className={`h-1.5 rounded-full ${i === active ? "bg-emerald-400" : "bg-emerald-200/30"}`}
      />
    ))}
  </View>
);

// ─── Main component ───────────────────────────────────────────────────────────
const Onboarding = () => {
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const goToSlide = (index: number) => {
    scrollRef.current?.scrollTo({ x: index * width, animated: true });
  };

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      goToSlide(activeIndex + 1);
    } else {
      scrollRef.current?.scrollTo({ x: 0, animated: true });
      router.push("/(auth)/sign-up");
    }
  };

  const handleSkip = () => {
    scrollRef.current?.scrollTo({ x: 0, animated: true });
    router.push("/(auth)/sign-up");
  };

  const onScroll = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const isLast = activeIndex === slides.length - 1;

  return (
    <SafeAreaView className="flex-1 bg-[#065f46]">
      <WaveLightBackground />

      {/* Header */}
      <View className="flex-row items-center justify-center px-6 pt-1">
        <View className="flex-1 items-start">
          <Image
            source={images.logoDark}
            className={cn("w-20 h-20", isLast && "mx-auto")}
            resizeMode="contain"
          />
        </View>

        <View className={cn("flex-1 items-end", isLast && "hidden")}>
          <TouchableOpacity onPress={handleSkip}>
            <Text className="font-PoppinsRegular text-sm text-emerald-200/75">
              Skip
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(index);
        }}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        className="flex-1"
      >
        {slides.map(({ key, Illustration, title, subtitle }) => (
          <View
            key={key}
            style={{ width }}
            className="flex-1 items-center justify-center px-5"
          >
            <View className="mb-8">
              <Illustration />
            </View>
            <Text className="text-3xl font-IBMPlexSansSemiBold text-center text-emerald-50 mb-3 leading-10">
              {title}
            </Text>
            <Text className="text-base font-PoppinsRegular text-center text-emerald-200/70 leading-6">
              {subtitle}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Footer */}
      <View className="px-6 pb-8 gap-4">
        <Indicator total={slides.length} active={activeIndex} />
        <CustomButton
          label={isLast ? "Get Started" : "Next"}
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
};

export default Onboarding;
