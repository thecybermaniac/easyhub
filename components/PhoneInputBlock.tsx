import { getCarrierLogo } from "@/lib/utils";
import { CarrierInfo } from "@/types/type";
import { Phone } from "lucide-react-native";
import { ActivityIndicator, Image, Text, View } from "react-native";
import CustomInput from "./CustomInput";

type PhoneInputProps = {
  phoneNumber: string;
  setPhoneNumber: (v: string) => void;
  carrierInfo: CarrierInfo | null;
  isValidating: boolean;
  validationError: string | null;
  isDarkMode: boolean;
};

const PhoneInputBlock = ({
  phoneNumber,
  setPhoneNumber,
  carrierInfo,
  isValidating,
  validationError,
}: PhoneInputProps) => {
  const carrierLogo = getCarrierLogo(carrierInfo?.carrier ?? "");
  return (
    <View className="relative gap-2">
      {isValidating && !carrierInfo && !validationError ? (
        <ActivityIndicator
          size="small"
          color="#065f46"
          className="absolute right-4 top-10"
        />
      ) : (
        <View className="w-14 h-14 absolute right-2 top-6">
          <Image
            source={carrierLogo}
            resizeMode="contain"
            className="w-full h-full"
          />
        </View>
      )}

      <CustomInput
        placeholder="080 1234 5678"
        label="Phone Number"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        icon={Phone}
        keyboardType="number-pad"
        maxLength={11}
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
