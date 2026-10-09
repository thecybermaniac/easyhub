import TodoCard from "@/components/TodoCard";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, View } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type TodoItem = {
  id: string;
  icon: string;
  title: string;
  description: string;
  buttonLabel: string;
  onPress: () => void;
};

type Props = {
  todos: TodoItem[];
  autoPlayInterval?: number; // ms, default 4000
};

const TodoSlider = ({ todos, autoPlayInterval = 4000 }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToIndex = useCallback((index: number) => {
    flatListRef.current?.scrollToIndex({ index, animated: true });
    setActiveIndex(index);
  }, []);

  const startAutoPlay = useCallback(() => {
    if (todos.length <= 1) return;
    timerRef.current = setTimeout(() => {
      const next = (activeIndex + 1) % todos.length;
      scrollToIndex(next);
    }, autoPlayInterval);
  }, [activeIndex, todos.length, autoPlayInterval, scrollToIndex]);

  // Reset timer whenever activeIndex changes
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    startAutoPlay();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [startAutoPlay]);

  const onMomentumScrollEnd = (e: any) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setActiveIndex(index);
  };

  if (!todos.length) return null;

  return (
    <View>
      {/*
        Negative mx-4 escapes the parent ScrollView's px-4 padding so the
        FlatList can own the full screen width. Each item is SCREEN_WIDTH wide
        (matching pagingEnabled's page size exactly), and re-applies px-4
        internally so the card sits flush with everything else on screen.
      */}
      <FlatList
        ref={flatListRef}
        data={todos}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollBeginDrag={() => {
          if (timerRef.current) clearTimeout(timerRef.current);
        }}
        style={{ marginHorizontal: -16 }}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
        renderItem={({ item }) => (
          <View
            style={{ width: SCREEN_WIDTH, paddingLeft: 16, paddingRight: 22 }}
          >
            <TodoCard
              icon={item.icon}
              title={item.title}
              description={item.description}
              buttonLabel={item.buttonLabel}
              onPress={item.onPress}
            />
          </View>
        )}
      />

      {/* Dot indicators — only shown when there's more than one todo */}
      {todos.length > 1 && (
        <View className="flex-row justify-center items-center gap-1.5 mt-2">
          {todos.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === activeIndex ? 16 : 6,
                height: 4,
                borderRadius: 3,
                backgroundColor: i === activeIndex ? "#065f46" : "#f8f8f840",
                // Smooth pill expansion via inline style since NativeWind
                // can't animate dynamic widths
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default TodoSlider;
