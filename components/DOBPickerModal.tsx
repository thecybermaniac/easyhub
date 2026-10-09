import CustomButton from "@/components/CustomButton";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MIN_AGE = 18;
const currentYear = new Date().getFullYear();
const MAX_SELECTABLE_YEAR = currentYear - MIN_AGE;
const YEARS = Array.from({ length: 100 }, (_, i) => MAX_SELECTABLE_YEAR - i);

const ITEM_HEIGHT = 44;
const COLUMN_HEIGHT = ITEM_HEIGHT * 5;

export interface DOB {
  day: number;
  month: number;
  year: number;
}

const getDaysInMonth = (month: number, year: number): number => {
  // month is 0-indexed; day 0 of next month = last day of this month
  return new Date(year, month + 1, 0).getDate();
};

const isAdult = (dob: DOB): boolean => {
  const today = new Date();
  const birthDate = new Date(dob.year, dob.month, dob.day);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age--;
  }

  return age >= MIN_AGE;
};

export const formatDOB = (dob: DOB | null): string => {
  if (!dob) return "";
  const d = String(dob.day).padStart(2, "0");
  const m = String(dob.month + 1).padStart(2, "0");
  return `${d} / ${m} / ${dob.year}`;
};

export const dobToISODate = (dob: DOB): string => {
  const m = String(dob.month + 1).padStart(2, "0");
  const d = String(dob.day).padStart(2, "0");
  return `${dob.year}-${m}-${d}`;
};

interface ScrollColumnProps {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

const ScrollColumn = ({
  items,
  selectedIndex,
  onSelect,
}: ScrollColumnProps) => {
  const scrollRef = useRef<ScrollView>(null);

  // Re-snap whenever the available items shrink (e.g. switching to Feb)
  // and the previously selected index no longer exists.
  useEffect(() => {
    const clampedIndex = Math.min(selectedIndex, items.length - 1);
    const timeout = setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: clampedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);
    return () => clearTimeout(timeout);
  }, [items.length]);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, height: COLUMN_HEIGHT }}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      nestedScrollEnabled
      onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
        onSelect(Math.max(0, Math.min(index, items.length - 1)));
      }}
    >
      <View style={{ height: ITEM_HEIGHT * 2 }} />
      {items.map((item, i) => (
        <TouchableOpacity
          key={item}
          activeOpacity={0.7}
          onPress={() => {
            onSelect(i);
            scrollRef.current?.scrollTo({ y: i * ITEM_HEIGHT, animated: true });
          }}
          style={{
            height: ITEM_HEIGHT,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 4,
            borderWidth: i === selectedIndex ? 1 : 0,
            borderColor: "#065f46",
            backgroundColor:
              i === selectedIndex ? "rgb(6 95 70 / 0.1)" : "transparent",
          }}
        >
          <Text
            style={{
              color: i === selectedIndex ? "#10b981" : "#6B7280",
              fontSize: 14,
              fontFamily:
                i === selectedIndex ? "PoppinsMedium" : "PoppinsRegular",
            }}
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
      <View style={{ height: ITEM_HEIGHT * 2 }} />
    </ScrollView>
  );
};

interface DOBPickerModalProps {
  visible: boolean;
  value: DOB | null;
  onClose: () => void;
  onConfirm: (dob: DOB) => void;
}

export const DOBPickerModal = ({
  visible,
  value,
  onClose,
  onConfirm,
}: DOBPickerModalProps) => {
  const [pending, setPending] = useState<DOB>(
    value ?? { day: 10, month: 4, year: 2003 },
  );

  useEffect(() => {
    if (visible) {
      setPending(value ?? { day: 10, month: 4, year: 2003 });
    }
  }, [visible, value]);

  const daysInSelectedMonth = useMemo(
    () => getDaysInMonth(pending.month, pending.year),
    [pending.month, pending.year],
  );

  const DAYS = useMemo(
    () => Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1),
    [daysInSelectedMonth],
  );

  // Clamp day if the selected month/year has fewer days (e.g. 31 -> Feb)
  useEffect(() => {
    if (pending.day > daysInSelectedMonth) {
      setPending((p) => ({ ...p, day: daysInSelectedMonth }));
    }
  }, [daysInSelectedMonth]);

  const isValidSelection = useMemo(() => {
    if (pending.day > daysInSelectedMonth) return false;
    return isAdult(pending);
  }, [pending, daysInSelectedMonth]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <TouchableOpacity
          className="flex-1"
          activeOpacity={1}
          onPress={onClose}
        />
        <View className="bg-[#1A1D1F] rounded-t-2xl p-4 pb-8">
          <View className="w-10 h-1 rounded-full bg-gray-600 self-center mb-3" />

          <Text className="text-foreground-dark text-base font-PoppinsSemiBold text-center mb-4">
            Date of Birth
          </Text>

          <View className="flex-row mb-2">
            {["Day", "Month", "Year"].map((h) => (
              <Text
                key={h}
                className="flex-1 text-center text-foreground-muted-dark text-xs font-PoppinsMedium"
              >
                {h}
              </Text>
            ))}
          </View>

          <View style={{ flexDirection: "row", height: COLUMN_HEIGHT, gap: 6 }}>
            <ScrollColumn
              items={DAYS.map(String)}
              selectedIndex={Math.min(pending.day, daysInSelectedMonth) - 1}
              onSelect={(i) => setPending((p) => ({ ...p, day: i + 1 }))}
            />
            <ScrollColumn
              items={MONTHS}
              selectedIndex={pending.month}
              onSelect={(i) => setPending((p) => ({ ...p, month: i }))}
            />
            <ScrollColumn
              items={YEARS.map(String)}
              selectedIndex={YEARS.indexOf(pending.year)}
              onSelect={(i) => setPending((p) => ({ ...p, year: YEARS[i] }))}
            />
          </View>

          {!isValidSelection && (
            <Text className="text-center text-xs font-PoppinsRegular text-red-400 mt-3">
              You must be at least {MIN_AGE} years old
            </Text>
          )}

          <CustomButton
            label="Confirm"
            disabled={!isValidSelection}
            onPress={() => onConfirm(pending)}
            containerClassName="mt-4 bg-[#065f46] rounded"
            textClassName="text-white"
          />
        </View>
      </View>
    </Modal>
  );
};
