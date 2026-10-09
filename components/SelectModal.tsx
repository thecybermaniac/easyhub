// components/SelectModal.tsx
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Check } from "lucide-react-native";

interface SelectModalProps {
  visible: boolean;
  title: string;
  options: string[];
  selected: string | null;
  onClose: () => void;
  onSelect: (value: string) => void;
}

export const SelectModal = ({
  visible,
  title,
  options,
  selected,
  onClose,
  onSelect,
}: SelectModalProps) => {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <TouchableOpacity className="flex-1" activeOpacity={1} onPress={onClose} />
        <View className="bg-[#1A1D1F] rounded-t-2xl p-4 pb-8 max-h-[70%]">
          <View className="w-10 h-1 rounded-full bg-gray-600 self-center mb-3" />
          <Text className="text-foreground-dark text-base font-PoppinsMedium text-center mb-3">
            {title}
          </Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {options.map((option) => {
              const isSelected = option === selected;
              return (
                <TouchableOpacity
                  key={option}
                  activeOpacity={0.7}
                  onPress={() => {
                    onSelect(option);
                    onClose();
                  }}
                  className="flex-row items-center justify-between px-2 py-3.5 border-b border-border/30"
                >
                  <Text
                    className={`font-PoppinsRegular ${
                      isSelected ? "text-[#10b981]" : "text-foreground-dark"
                    }`}
                  >
                    {option}
                  </Text>
                  {isSelected && <Check size={18} color="#10b981" />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};