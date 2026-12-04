import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import {
  DOB,
  DOBPickerModal,
  dobToISODate,
  formatDOB,
} from "@/components/DOBPickerModal";
import { SelectModal } from "@/components/SelectModal";
import {
  NIGERIA_STATES,
  NIGERIA_STATES_LGA,
} from "@/constants/nigeriaStatesLGA";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import { registerPushToken } from "@/lib/notification";
import { BASE_URL } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import {
  Building,
  Calendar,
  Camera,
  Gift,
  IdCard,
  Mail,
  Map,
  MapPin,
  ShieldCheck,
  Smartphone,
  User,
  Users,
} from "lucide-react-native";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type LoginPreference = "remember_me" | "always_require" | "inactivity";
type Gender = "Male" | "Female";

const GENDER_OPTIONS: Gender[] = ["Male", "Female"];

const LOGIN_PREFERENCE_OPTIONS: {
  value: LoginPreference;
  title: string;
  description: string;
  icon: typeof Smartphone;
}[] = [
  {
    value: "remember_me",
    title: "Remember Me",
    description: "Stay signed in until you log out manually.",
    icon: Smartphone,
  },
  {
    value: "always_require",
    title: "Always Require Login",
    description: "Ask for your PIN every time you open the app.",
    icon: ShieldCheck,
  },
  {
    value: "inactivity",
    title: "Require After Inactivity",
    description: "Ask for your PIN after 60 minutes of inactivity.",
    icon: Calendar,
  },
];

const Onboarding = () => {
  const { token, signIn } = useAuth();
  const { showToast } = useContext(ToastContext);

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // ── Step 1 state ──
  const [basicInfo, setBasicInfo] = useState({
    name: "",
    email: "",
    referralCode: "",
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // ── Step 2 state ──
  const [dob, setDob] = useState<DOB | null>(null);
  const [dobModalVisible, setDobModalVisible] = useState(false);
  const [nin, setNin] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [address, setAddress] = useState("");
  const [stateOfResidence, setStateOfResidence] = useState<string | null>(null);
  const [stateModalVisible, setStateModalVisible] = useState(false);
  const [lga, setLga] = useState<string | null>(null);
  const [lgaModalVisible, setLgaModalVisible] = useState(false);
  const { setUser } = useUserStore();

  useEffect(() => {
    const registerForPushNotifications = async () => {
      if (token) {
        try {
          await registerPushToken(token);
        } catch (error) {
          console.error("Error registering for push notifications:", error);
        }
      }
    };

    registerForPushNotifications();
  }, [token]);

  const availableLGAs = useMemo(
    () =>
      stateOfResidence ? (NIGERIA_STATES_LGA[stateOfResidence] ?? []) : [],
    [stateOfResidence],
  );

  // ── Step 3 state ──
  const [loginPreference, setLoginPreference] =
    useState<LoginPreference>("remember_me");

  // ── Image picker ──
  const handlePickImage = useCallback(async () => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        showToast({
          type: "error",
          message: "Camera roll permission is required to select a photo.",
        });
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  }, [showToast]);

  // ── Step 1: submit basic info ──
  async function handleStepOne() {
    if (!basicInfo.name || !basicInfo.email) {
      showToast({ type: "error", message: "Name and email are required." });
      return;
    }

    setIsLoading(true);
    try {
      const ext = profileImage?.split(".").pop()?.toLowerCase() || "jpg";
      const formData = new FormData();
      formData.append("name", basicInfo.name.trim());
      formData.append("email", basicInfo.email.trim());

      if (profileImage) {
        const filename = profileImage.split("/").pop() ?? "avatar.jpg";
        const ext = filename.split(".").pop()?.toLowerCase();

        formData.append("avatar", {
          uri: profileImage,
          name: filename,
          type: ext === "png" ? "image/png" : "image/jpeg",
        } as any);
      }

      if (basicInfo.referralCode.trim()) {
        formData.append("referral_code", basicInfo.referralCode.trim());
      }

      const res = await fetch(`${BASE_URL}/onboarding/basic-info`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Failed to save info",
        });
        return;
      }

      setStep(2);
    } catch (error: any) {
      showToast({
        type: "error",
        message: error.message ?? "Network error. Please try again.",
      });
      console.log("Error in handleStepOne:", error.message);
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 2: submit identification info ──
  async function handleStepTwo() {
    if (!dob || !gender || !address || !stateOfResidence || !lga) {
      showToast({
        type: "error",
        message: "Please fill in all required fields.",
      });
      return;
    }

    if (nin && nin.length > 0 && nin.length < 11) {
      showToast({
        type: "error",
        message: "NIN must be 11 digits.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/onboarding/identification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dob: dob ? dobToISODate(dob) : undefined,
          nin: nin || undefined,
          gender: gender ?? undefined,
          address: address || undefined,
          state: stateOfResidence ?? undefined,
          lga: lga ?? undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Failed to save info",
        });
        return;
      }

      setStep(3);
    } catch (error: any) {
      showToast({
        type: "error",
        message: error.message ?? "Network error. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 3: submit login preference, finish onboarding ──
  async function handleStepThree() {
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/onboarding/login-preference`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ login_preference: loginPreference }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast({
          type: "error",
          message: data.error ?? "Failed to finish onboarding",
        });
        return;
      }

      if (token) {
        await signIn(token, loginPreference);

        setUser((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            name: basicInfo.name,
            email: basicInfo.email,
            referral_code: basicInfo.referralCode,
          };
        });

        router.replace("/(root)/(tabs)");
      }
    } catch (error: any) {
      showToast({
        type: "error",
        message: error.message ?? "Network error. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="p-5 gap-4">
          {/* Step indicator */}
          <View className="flex-row justify-center gap-2 mb-2">
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                className={`h-1 rounded-full ${
                  s === step ? "w-8 bg-[#065f46]" : "w-4 bg-gray-700"
                }`}
              />
            ))}
          </View>

          {/* ── Step 1: Basic Info ── */}
          {step === 1 && (
            <>
              <Text className="text-lg text-foreground-dark font-PoppinsMedium text-center">
                Complete Profile
              </Text>
              <Text className="text-sm text-foreground-muted-dark font-PoppinsRegular text-center -mt-4">
                Help us know more about yourself.
              </Text>

              <TouchableOpacity
                onPress={handlePickImage}
                className="flex-row justify-center items-center mt-2 w-32 h-32 rounded-full mx-auto border border-border relative"
                activeOpacity={0.8}
              >
                {profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    className="w-full h-full rounded-full"
                    resizeMode="cover"
                  />
                ) : (
                  <User size={100} fill="#4b5563" strokeOpacity={0} />
                )}
                <View className="absolute bottom-1 right-1">
                  <Camera
                    size={30}
                    fill="white"
                    color="#0D0F10"
                    strokeWidth={1}
                  />
                </View>
              </TouchableOpacity>

              <View className="gap-3">
                <CustomInput
                  label="Full Name"
                  value={basicInfo.name}
                  placeholder="Enter your full name"
                  autoCapitalize="none"
                  icon={User}
                  onChangeText={(text) =>
                    setBasicInfo({ ...basicInfo, name: text })
                  }
                />
                <CustomInput
                  label="Email Address"
                  value={basicInfo.email}
                  placeholder="Enter your email address"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  icon={Mail}
                  onChangeText={(text) =>
                    setBasicInfo({ ...basicInfo, email: text })
                  }
                />
                <CustomInput
                  label="Referral Code"
                  value={basicInfo.referralCode}
                  placeholder="Enter referral code (if any)"
                  autoCapitalize="none"
                  optional
                  icon={Gift}
                  onChangeText={(text) =>
                    setBasicInfo({ ...basicInfo, referralCode: text })
                  }
                />

                <CustomButton
                  label={isLoading ? "Saving..." : "Continue"}
                  disabled={isLoading}
                  onPress={handleStepOne}
                  containerClassName="mt-2 bg-[#065f46] rounded"
                  textClassName="text-white"
                />
              </View>
            </>
          )}

          {/* ── Step 2: Identification ── */}
          {step === 2 && (
            <>
              <Text className="text-lg text-foreground-dark font-PoppinsMedium text-center">
                Identification Details
              </Text>
              <Text className="text-sm text-foreground-muted-dark font-PoppinsRegular text-center -mt-4 mb-4">
                This helps us verify your identity and unlock all services.
              </Text>

              <View className="mt-4 gap-4">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setDobModalVisible(true)}
                >
                  <View pointerEvents="none">
                    <CustomInput
                      label="Date of Birth"
                      value={formatDOB(dob)}
                      placeholder="DD / MM / YYYY"
                      autoCapitalize="none"
                      editable={false}
                      icon={Calendar}
                      onChangeText={() => {}}
                    />
                  </View>
                </TouchableOpacity>

                <View>
                  <CustomInput
                    label="NIN"
                    value={nin}
                    placeholder="Enter your 11-digit NIN"
                    keyboardType="number-pad"
                    maxLength={11}
                    icon={IdCard}
                    optional
                    onChangeText={setNin}
                  />
                  <View className="flex-row items-start gap-1.5 mt-1.5">
                    <Ionicons
                      name="information-circle"
                      size={14}
                      color="#9ca3af"
                    />
                    <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                      NIN verification is required for some services like
                      airtime to cash conversion and withdrawals
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setGenderModalVisible(true)}
                >
                  <View pointerEvents="none">
                    <CustomInput
                      label="Gender"
                      value={gender ?? ""}
                      placeholder="Select gender"
                      editable={false}
                      icon={Users}
                      onChangeText={() => {}}
                    />
                  </View>
                </TouchableOpacity>

                <CustomInput
                  label="Residential Address"
                  value={address}
                  placeholder="Enter your address"
                  autoCapitalize="words"
                  icon={MapPin}
                  onChangeText={setAddress}
                />

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setStateModalVisible(true)}
                >
                  <View pointerEvents="none">
                    <CustomInput
                      label="State of Residence"
                      value={stateOfResidence ?? ""}
                      placeholder="Select state"
                      editable={false}
                      icon={Map}
                      onChangeText={() => {}}
                    />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  disabled={!stateOfResidence}
                  onPress={() => setLgaModalVisible(true)}
                >
                  <View pointerEvents="none">
                    <CustomInput
                      label="LGA"
                      value={lga ?? ""}
                      placeholder={
                        stateOfResidence ? "Select LGA" : "Select a state first"
                      }
                      editable={false}
                      icon={Building}
                      onChangeText={() => {}}
                    />
                  </View>
                </TouchableOpacity>

                <CustomButton
                  label={isLoading ? "Saving..." : "Continue"}
                  disabled={isLoading}
                  onPress={handleStepTwo}
                  containerClassName="mt-2 bg-[#065f46] rounded"
                  textClassName="text-white"
                />
              </View>
            </>
          )}

          {/* ── Step 3: Login Preference ── */}
          {step === 3 && (
            <>
              <Text className="text-lg text-foreground-dark font-PoppinsMedium text-center">
                Login Preference
              </Text>
              <Text className="text-sm text-foreground-muted-dark font-PoppinsRegular text-center -mt-4 mb-4">
                Choose how you'd like to stay signed in.
              </Text>

              <View className="mt-4 gap-4">
                {LOGIN_PREFERENCE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const selected = loginPreference === option.value;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      activeOpacity={0.8}
                      onPress={() => setLoginPreference(option.value)}
                      className={`flex-row items-center gap-3 p-4 rounded border ${
                        selected
                          ? "border-[#065f46] bg-[#065f46]/10"
                          : "border-border"
                      }`}
                    >
                      <Icon
                        size={22}
                        color={selected ? "#10b981" : "#9CA3AF"}
                      />
                      <View className="flex-1">
                        <Text
                          className={`font-PoppinsMedium ${
                            selected ? "text-[#10b981]" : "text-foreground-dark"
                          }`}
                        >
                          {option.title}
                        </Text>
                        <Text className="text-foreground-muted-dark text-xs font-PoppinsRegular mt-0.5">
                          {option.description}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}

                <CustomButton
                  label={isLoading ? "Finishing..." : "Finish"}
                  disabled={isLoading}
                  onPress={handleStepThree}
                  containerClassName="mt-2 bg-[#065f46] rounded"
                  textClassName="text-white"
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <DOBPickerModal
        visible={dobModalVisible}
        value={dob}
        onClose={() => setDobModalVisible(false)}
        onConfirm={(selected) => {
          setDob(selected);
          setDobModalVisible(false);
        }}
      />

      <SelectModal
        visible={genderModalVisible}
        title="Select Gender"
        options={GENDER_OPTIONS}
        selected={gender}
        onClose={() => setGenderModalVisible(false)}
        onSelect={(value) => setGender(value as Gender)}
      />

      <SelectModal
        visible={stateModalVisible}
        title="Select State"
        options={NIGERIA_STATES}
        selected={stateOfResidence}
        onClose={() => setStateModalVisible(false)}
        onSelect={(value) => {
          setStateOfResidence(value);
          setLga(null); // reset LGA when state changes
        }}
      />

      <SelectModal
        visible={lgaModalVisible}
        title="Select LGA"
        options={availableLGAs}
        selected={lga}
        onClose={() => setLgaModalVisible(false)}
        onSelect={setLga}
      />
    </SafeAreaView>
  );
};

export default Onboarding;
