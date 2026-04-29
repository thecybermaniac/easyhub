import { images } from "@/constants";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

const { width, height } = Dimensions.get("window");

// ─── Hex-grid constellation background ───────────────────────────────────────
// Completely distinct from the onboarding wave blobs.
// Renders a flat hex grid with staggered cell shimmer + drifting node particles
// connected by faint constellation lines.

// Build flat-top hex centres covering the screen
const HEX_SIZE = 38; // flat-top radius
const HEX_W = HEX_SIZE * 2;
const HEX_H = Math.sqrt(3) * HEX_SIZE;
const COLS = Math.ceil(width / (HEX_W * 0.75)) + 2;
const ROWS = Math.ceil(height / HEX_H) + 2;

type HexCell = { cx: number; cy: number; path: string; key: string };

const buildHexGrid = (): HexCell[] => {
  const cells: HexCell[] = [];
  for (let col = -1; col < COLS; col++) {
    for (let row = -1; row < ROWS; row++) {
      const cx = col * HEX_W * 0.75;
      const cy = row * HEX_H + (col % 2 !== 0 ? HEX_H / 2 : 0);
      // flat-top hexagon path
      const pts = Array.from({ length: 6 }, (_, k) => {
        const angle = (Math.PI / 180) * (60 * k);
        return `${cx + HEX_SIZE * Math.cos(angle)},${cy + HEX_SIZE * Math.sin(angle)}`;
      });
      cells.push({ cx, cy, path: `M${pts.join("L")}Z`, key: `${col}-${row}` });
    }
  }
  return cells;
};

const HEX_CELLS = buildHexGrid();

// Pick a sparse set of nodes to act as constellation vertices
const seededRandom = (seed: number) => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

const NODE_CELLS = HEX_CELLS.filter((_, i) => seededRandom(i * 7) > 0.82);

type ConstellationLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  key: string;
};

const buildEdges = (): ConstellationLine[] => {
  const edges: ConstellationLine[] = [];
  NODE_CELLS.forEach((a, i) => {
    NODE_CELLS.forEach((b, j) => {
      if (j <= i) return;
      const dist = Math.hypot(a.cx - b.cx, a.cy - b.cy);
      if (dist < HEX_W * 2.2) {
        edges.push({
          x1: a.cx,
          y1: a.cy,
          x2: b.cx,
          y2: b.cy,
          key: `${i}-${j}`,
        });
      }
    });
  });
  return edges;
};

const EDGES = buildEdges();

// Individual animated hex cell
const AnimatedHexCell = React.memo(
  ({ path, delay }: { path: string; delay: number }) => {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2800 + delay * 0.4,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 2800 + delay * 0.4,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ]),
      ).start();
    }, []);

    const opacity = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.0, 0.07],
    });

    return (
      <Animated.View
        style={[StyleSheet.absoluteFillObject, { opacity }]}
        pointerEvents="none"
      >
        <Svg width={width} height={height}>
          <Path
            d={path}
            fill="#34d399"
            stroke="#6ee7b7"
            strokeWidth="0.6"
            strokeOpacity="0.35"
            fillOpacity="1"
          />
        </Svg>
      </Animated.View>
    );
  },
);

// Drifting node particle
const DriftNode = React.memo(
  ({ cx, cy, index }: { cx: number; cy: number; index: number }) => {
    const drift = useRef(new Animated.Value(0)).current;
    const glow = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const d = index * 430;
      Animated.loop(
        Animated.sequence([
          Animated.delay(d % 3000),
          Animated.timing(drift, {
            toValue: 1,
            duration: 5000 + (index % 5) * 600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(drift, {
            toValue: 0,
            duration: 5000 + (index % 5) * 600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.delay((d + 1200) % 4000),
          Animated.timing(glow, {
            toValue: 1,
            duration: 1600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(glow, {
            toValue: 0,
            duration: 1600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }, []);

    const translateY = drift.interpolate({
      inputRange: [0, 1],
      outputRange: [0, index % 2 === 0 ? -6 : 5],
    });
    const translateX = drift.interpolate({
      inputRange: [0, 1],
      outputRange: [0, index % 3 === 0 ? 4 : -3],
    });
    const opacity = glow.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.85],
    });
    const scale = glow.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.6],
    });

    return (
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          { opacity, transform: [{ translateX }, { translateY }] },
        ]}
        pointerEvents="none"
      >
        <Svg width={width} height={height}>
          <Circle cx={cx} cy={cy} r={2.2} fill="#a7f3d0" />
        </Svg>
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            { opacity: glow, transform: [{ scale }] },
          ]}
        >
          <Svg width={width} height={height}>
            <Circle cx={cx} cy={cy} r={3.5} fill="#34d399" opacity="0.35" />
          </Svg>
        </Animated.View>
      </Animated.View>
    );
  },
);

export const WaveLightBackground = () => {
  // Subtle vignette sweep — slow diagonal light band
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 8000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      }),
    ).start();
  }, []);

  const lightX = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.5, width * 1.3],
  });

  // Only animate a sample of cells to stay performant
  const sampledCells = HEX_CELLS.filter((_, i) => i % 3 === 0);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Static hex grid skeleton */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <LinearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#065f46" stopOpacity="1" />
            <Stop offset="45%" stopColor="#0a7a5a" stopOpacity="1" />
            <Stop offset="100%" stopColor="#043927" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        {/* Base tinted fill */}
        <Path d={`M0,0 H${width} V${height} H0Z`} fill="url(#sweepGrad)" />
        {/* Static hex outlines */}
        {HEX_CELLS.map((cell) => (
          <Path
            key={cell.key}
            d={cell.path}
            fill="none"
            stroke="#34d399"
            strokeWidth="0.5"
            strokeOpacity="0.055"
          />
        ))}
        {/* Constellation edges */}
        {EDGES.map((e) => (
          <Line
            key={e.key}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="#6ee7b7"
            strokeWidth="0.6"
            strokeOpacity="0.12"
          />
        ))}
      </Svg>

      {/* Staggered shimmer cells */}
      {sampledCells.map((cell, i) => (
        <AnimatedHexCell
          key={cell.key}
          path={cell.path}
          delay={(i * 317) % 5000}
        />
      ))}

      {/* Drifting constellation nodes */}
      {NODE_CELLS.slice(0, 18).map((node, i) => (
        <DriftNode key={node.key} cx={node.cx} cy={node.cy} index={i} />
      ))}

      {/* Diagonal sweep light band */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            transform: [{ translateX: lightX }, { rotate: "-15deg" }],
            width: width * 0.35,
            backgroundColor: "transparent",
          },
        ]}
      >
        <Svg
          width={width * 0.35}
          height={height * 1.4}
          style={{ marginTop: -height * 0.1 }}
        >
          <Defs>
            <LinearGradient id="band" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#a7f3d0" stopOpacity="0" />
              <Stop offset="50%" stopColor="#a7f3d0" stopOpacity="0.04" />
              <Stop offset="100%" stopColor="#a7f3d0" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path
            d={`M0,0 H${width * 0.35} V${height * 1.4} H0Z`}
            fill="url(#band)"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

// ─── Orbital Spinner ──────────────────────────────────────────────────────────
const OrbitalSpinner = () => {
  // Ring 1 — fast, tight orbit
  const orbit1 = useRef(new Animated.Value(0)).current;
  // Ring 2 — medium, wider orbit (counter-clockwise)
  const orbit2 = useRef(new Animated.Value(0)).current;
  // Ring 3 — slow, outermost orbit
  const orbit3 = useRef(new Animated.Value(0)).current;
  // Pulse glow on center logo backing
  const pulse = useRef(new Animated.Value(0)).current;
  // Arc dash animation
  const arcProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(orbit1, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.timing(orbit2, {
        toValue: 1,
        duration: 2800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.timing(orbit3, {
        toValue: 1,
        duration: 4200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.timing(arcProgress, {
        toValue: 1,
        duration: 1400,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
    ).start();
  }, []);

  // Interpolate rotations
  const rotate1 = orbit1.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const rotate2 = orbit2.interpolate({
    inputRange: [0, 1],
    outputRange: ["360deg", "0deg"], // counter-clockwise
  });
  const rotate3 = orbit3.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Sizes
  const CENTER = 120;
  const R1 = 56;
  const R2 = 80;
  const R3 = 104;
  const DOT1 = 7;
  const DOT2 = 5;
  const DOT3 = 4;

  return (
    <View style={styles.spinnerContainer}>
      {/* Outer static ring track */}
      <Svg
        width={CENTER * 2}
        height={CENTER * 2}
        style={StyleSheet.absoluteFillObject}
      >
        <Defs>
          <RadialGradient id="glowCenter" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#34d399" stopOpacity="0.25" />
            <Stop offset="100%" stopColor="#065f46" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {/* Glow aura */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={CENTER - 4}
          fill="url(#glowCenter)"
        />
        {/* Static track rings */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={R1}
          fill="none"
          stroke="#a7f3d0"
          strokeWidth="1"
          strokeOpacity="0.12"
          strokeDasharray="4 6"
        />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={R2}
          fill="none"
          stroke="#6ee7b7"
          strokeWidth="1"
          strokeOpacity="0.1"
          strokeDasharray="3 8"
        />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={R3}
          fill="none"
          stroke="#34d399"
          strokeWidth="0.8"
          strokeOpacity="0.08"
          strokeDasharray="2 10"
        />
      </Svg>

      {/* Orbit 1 — inner, fast, bright dot */}
      <Animated.View
        style={[styles.orbitWrapper, { transform: [{ rotate: rotate1 }] }]}
      >
        <View
          style={[
            styles.orbitArm,
            { width: R1, top: CENTER - DOT1 / 2, left: CENTER },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT1,
                height: DOT1,
                borderRadius: DOT1,
                backgroundColor: "#34d399",
                shadowColor: "#34d399",
                shadowRadius: 8,
                shadowOpacity: 0.9,
                elevation: 6,
              },
            ]}
          />
        </View>
        {/* trailing dot, 180° opposite */}
        <View
          style={[
            styles.orbitArm,
            {
              width: R1,
              top: CENTER - 3.5 / 2,
              left: CENTER,
              transform: [{ rotate: "180deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: 3.5,
                height: 3.5,
                borderRadius: 3.5,
                backgroundColor: "#a7f3d0",
                opacity: 0.45,
              },
            ]}
          />
        </View>
      </Animated.View>

      {/* Orbit 2 — mid, counter-clockwise, emerald */}
      <Animated.View
        style={[styles.orbitWrapper, { transform: [{ rotate: rotate2 }] }]}
      >
        <View
          style={[
            styles.orbitArm,
            { width: R2, top: CENTER - DOT2 / 2, left: CENTER },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT2,
                height: DOT2,
                borderRadius: DOT2,
                backgroundColor: "#6ee7b7",
                shadowColor: "#6ee7b7",
                shadowRadius: 6,
                shadowOpacity: 0.8,
                elevation: 4,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.orbitArm,
            {
              width: R2,
              top: CENTER - DOT2 / 2,
              left: CENTER,
              transform: [{ rotate: "120deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT2 * 0.6,
                height: DOT2 * 0.6,
                borderRadius: DOT2,
                backgroundColor: "#a7f3d0",
                opacity: 0.35,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.orbitArm,
            {
              width: R2,
              top: CENTER - DOT2 / 2,
              left: CENTER,
              transform: [{ rotate: "240deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT2 * 0.6,
                height: DOT2 * 0.6,
                borderRadius: DOT2,
                backgroundColor: "#a7f3d0",
                opacity: 0.35,
              },
            ]}
          />
        </View>
      </Animated.View>

      {/* Orbit 3 — outer, slow, dim */}
      <Animated.View
        style={[styles.orbitWrapper, { transform: [{ rotate: rotate3 }] }]}
      >
        <View
          style={[
            styles.orbitArm,
            { width: R3, top: CENTER - DOT3 / 2, left: CENTER },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT3,
                height: DOT3,
                borderRadius: DOT3,
                backgroundColor: "#d1fae5",
                shadowColor: "#d1fae5",
                shadowRadius: 5,
                shadowOpacity: 0.7,
                elevation: 3,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.orbitArm,
            {
              width: R3,
              top: CENTER - DOT3 / 2,
              left: CENTER,
              transform: [{ rotate: "90deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT3 * 0.55,
                height: DOT3 * 0.55,
                borderRadius: DOT3,
                backgroundColor: "#6ee7b7",
                opacity: 0.3,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.orbitArm,
            {
              width: R3,
              top: CENTER - DOT3 / 2,
              left: CENTER,
              transform: [{ rotate: "180deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT3 * 0.55,
                height: DOT3 * 0.55,
                borderRadius: DOT3,
                backgroundColor: "#6ee7b7",
                opacity: 0.3,
              },
            ]}
          />
        </View>
        <View
          style={[
            styles.orbitArm,
            {
              width: R3,
              top: CENTER - DOT3 / 2,
              left: CENTER,
              transform: [{ rotate: "270deg" }],
            },
          ]}
        >
          <View
            style={[
              styles.orbitDot,
              {
                width: DOT3 * 0.55,
                height: DOT3 * 0.55,
                borderRadius: DOT3,
                backgroundColor: "#6ee7b7",
                opacity: 0.3,
              },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
};

// ─── Loader Screen ────────────────────────────────────────────────────────────
const LOGO_SIZE = 150;

const SplashLoader = () => {
  // Staggered fade-in: logo first, tagline second, spinner third
  const fadeLogo = useRef(new Animated.Value(0)).current;
  const fadeTagline = useRef(new Animated.Value(0)).current;
  const fadeSpinner = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeLogo, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideUp, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(fadeTagline, {
        toValue: 1,
        duration: 500,
        delay: 80,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(fadeSpinner, {
        toValue: 1,
        duration: 400,
        delay: 60,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <WaveLightBackground />

      <View style={styles.center}>
        {/* Logo */}
        <Animated.View
          style={{
            opacity: fadeLogo,
            transform: [{ translateY: slideUp }],
            alignItems: "center",
          }}
        >
          <Image
            source={images.logoDark}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Tagline */}
        <Animated.View
          style={{ opacity: fadeTagline, alignItems: "center", marginTop: 14 }}
        >
          <Text style={styles.tagline}>
            Fast, Secure and Hassle-Free Bill Payments
          </Text>
        </Animated.View>

        {/* Divider accent */}
        <Animated.View style={[styles.divider, { opacity: fadeTagline }]} />

        {/* Orbital spinner */}
        <Animated.View style={{ opacity: fadeSpinner, marginTop: 8 }}>
          <OrbitalSpinner />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default SplashLoader;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#065f46",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  tagline: {
    fontSize: 13.5,
    color: "#a7f3d0",
    textAlign: "center",
    letterSpacing: 0.4,
    lineHeight: 20,
    fontFamily: "PoppinsRegular",
    opacity: 0.8,
  },
  divider: {
    width: 40,
    height: 1.5,
    backgroundColor: "#34d399",
    borderRadius: 2,
    marginTop: 20,
    opacity: 0.4,
  },
  spinnerContainer: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  orbitWrapper: {
    position: "absolute",
    width: 240,
    height: 240,
    top: 0,
    left: 0,
  },
  orbitArm: {
    position: "absolute",
    height: 10,
    justifyContent: "center",
    alignItems: "flex-end",
    transformOrigin: "left center",
  },
  orbitDot: {
    position: "absolute",
  },
});
