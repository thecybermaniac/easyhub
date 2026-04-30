import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    FlatList,
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

type Slide = {
  id: string;
  uri?: string;
  local?: any; // require(...)
  onPress?: () => void;
};

type PromoSliderProps = {
  images: Slide[];
  height?: number;
  autoScrollInterval?: number;
};

const DEFAULT_INTERVAL = 4000;

export const PromoSlider = ({
  images,
  height = 160,
  autoScrollInterval = DEFAULT_INTERVAL,
}: PromoSliderProps) => {
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(1); // start at 1 (for looping)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const SLIDE_WIDTH = width;

  // 🔁 Duplicate edges for seamless loop
  const loopedImages =
    images.length > 1
      ? [images[images.length - 1], ...images, images[0]]
      : images;

  // Animated dots
  const dotWidths = useRef(
    images.map((_, i) => new Animated.Value(i === 0 ? 16 : 6)),
  ).current;

  const animateDots = (index: number) => {
    const realIndex =
      index - 1 < 0
        ? images.length - 1
        : index - 1 >= images.length
          ? 0
          : index - 1;

    const animations = dotWidths.map((anim, i) =>
      Animated.spring(anim, {
        toValue: i === realIndex ? 16 : 6,
        useNativeDriver: false,
        speed: 20,
        bounciness: 0,
      }),
    );

    Animated.parallel(animations).start();
  };

  const scrollToIndex = (index: number, animated = true) => {
    flatListRef.current?.scrollToOffset({
      offset: index * SLIDE_WIDTH,
      animated,
    });

    setActiveIndex(index);
    animateDots(index);
  };

  const startAutoScroll = () => {
    if (images.length <= 1) return;

    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = prev + 1;
        scrollToIndex(next);
        return next;
      });
    }, autoScrollInterval);
  };

  const stopAutoScroll = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => {
    if (images.length > 1) {
      setTimeout(() => scrollToIndex(1, false), 0); // jump to first real slide
    }
    startAutoScroll();
    return stopAutoScroll;
  }, [images]);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    let index = Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH);

    // 🔁 Seamless loop correction
    if (index === 0) {
      index = images.length;
      scrollToIndex(index, false);
    } else if (index === loopedImages.length - 1) {
      index = 1;
      scrollToIndex(index, false);
    }

    setActiveIndex(index);
    animateDots(index);
  };

  const renderItem = ({ item }: { item: Slide }) => {
    const source = item.local ? item.local : { uri: item.uri };

    const content = (
      <Image
        source={source}
        style={{
          width: "89.5%",
          height: "100%",
          borderRadius: 4,
        }}
        resizeMode="cover"
      />
    );

    return (
      <View
        style={{
          width: SLIDE_WIDTH,
          height, // 🔑 THIS creates visible rounded edges
        }}
      >
        <View
          style={{
            flex: 1,
            borderRadius: 4,
            overflow: "hidden",
            backgroundColor: "transparent",
          }}
        >
          {item.onPress ? (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={item.onPress}
              style={{ flex: 1 }}
            >
              {content}
            </TouchableOpacity>
          ) : (
            content
          )}
        </View>
      </View>
    );
  };

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={loopedImages}
        keyExtractor={(_, i) => i.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={SLIDE_WIDTH}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScrollEnd}
        onScrollBeginDrag={stopAutoScroll}
        onScrollEndDrag={startAutoScroll}
        getItemLayout={(_, index) => ({
          length: SLIDE_WIDTH,
          offset: SLIDE_WIDTH * index,
          index,
        })}
        renderItem={renderItem}
      />

      {/* Pagination */}
      {images.length > 1 && (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginTop: 8,
          }}
        >
          {images.map((_, i) => (
            <Animated.View
              key={i}
              style={{
                width: dotWidths[i],
                height: 6,
                borderRadius: 3,
                backgroundColor: "#333",
                marginHorizontal: 4,
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};
