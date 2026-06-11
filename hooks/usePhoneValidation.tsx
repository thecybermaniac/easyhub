import { useUserStore } from "@/store/user-store";
import { CarrierInfo } from "@/types/type";
import axios from "axios";
import { useEffect, useState } from "react";

const usePhoneValidation = (defaultValue: string | undefined) => {
  const { user } = useUserStore();
  const [phoneNumber, setPhoneNumber] = useState(defaultValue ?? "");
  const [carrierInfo, setCarrierInfo] = useState<CarrierInfo | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (phoneNumber.length !== 11) {
      setCarrierInfo(null);
      setValidationError(null);
      return;
    }
    const validate = async () => {
      setIsValidating(true);
      setValidationError(null);
      setCarrierInfo(null);
      try {
        const formattedPhone = phoneNumber.startsWith("0")
          ? `+234${phoneNumber.slice(1)}`
          : phoneNumber;
        const res = await axios.get("https://api.veriphone.io/v2/verify", {
          params: { phone: formattedPhone },
          headers: {
            Authorization: `Bearer ${process.env.EXPO_PUBLIC_VERIPHONE_API_KEY}`,
          },
        });
        const data = res.data;
        if (data.status !== "success" || !data.phone_valid) {
          setValidationError("Invalid or unrecognised phone number.");
          return;
        }
        setCarrierInfo({
          carrier: data.carrier ?? "Unknown",
          valid: data.phone_valid,
          line_type: data.phone_type ?? null,
        });
      } catch {
        setValidationError("Could not validate phone number. Try again.");
      } finally {
        setIsValidating(false);
      }
    };
    validate();
  }, [phoneNumber]);

  return {
    phoneNumber,
    setPhoneNumber,
    carrierInfo,
    isValidating,
    validationError,
  };
};

export default usePhoneValidation;
