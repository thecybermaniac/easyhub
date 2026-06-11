import { CarrierInfo } from "@/types/type";
import { Phone } from "lucide-react-native";
import { ActivityIndicator, Text, View } from "react-native";
import CustomInput from "./CustomInput";

type PhoneInputProps = {
  phoneNumber: string;
  setPhoneNumber: (v: string) => void;
  carrierInfo: CarrierInfo | null;
  isValidating: boolean;
  validationError: string | null;
};

const PhoneInputBlock = ({
  phoneNumber,
  setPhoneNumber,
  carrierInfo,
  isValidating,
  validationError,
}: PhoneInputProps) => {
  return (
    <View className="relative gap-2">
      {isValidating && !carrierInfo && !validationError && (
        <ActivityIndicator
          size="small"
          color="#065f46"
          className="absolute right-4 top-9"
        />
      )}

      <CustomInput
        placeholder="Enter phone number"
        label="Phone Number"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        icon={Phone}
        keyboardType="number-pad"
        maxLength={11}
        carrierInfo={carrierInfo}
      />

      {validationError && (
        <Text className="text-xs font-PoppinsMedium text-red-500 ml-1">
          {validationError}
        </Text>
      )}
    </View>
  );
};

export default PhoneInputBlock;
