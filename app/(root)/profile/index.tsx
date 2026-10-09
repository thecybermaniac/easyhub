import { Divider } from "@/app/(root)/services/summary";
import { images } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { ToastContext } from "@/context/toast/ToastContext";
import {
  BASE_URL,
  cn,
  getUserName,
  maskDateOfBirth,
  maskEmail,
} from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { ArrowLeft, Camera, ChevronRight } from "lucide-react-native";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Profile = () => {
  const { user, setUser } = useUserStore();
  const { token } = useAuth();
  const { showToast } = useContext(ToastContext);
  const [profileImage, setProfileImage] = useState<string | null>(
    user?.avatar || null,
  );
  const [imageLoading, setImageLoading] = useState(!!user?.avatar);
  const [uploadingImage, setUploadingImage] = useState(false);
  const spin = useRef(new Animated.Value(0)).current;
  const isSpinning = imageLoading || uploadingImage;

  useEffect(() => {
    if (!isSpinning) return;

    spin.setValue(0);
    const animation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();

    return () => animation.stop();
  }, [isSpinning, spin]);

  const settingsInfo = [
    {
      id: "username",
      label: "Full Name",
      value: user?.name || "Not set",
      editable: true,
    },
    {
      id: "phone",
      label: "Phone",
      value: user?.phone || "Not set",
      editable: true,
    },
    {
      id: "email",
      label: "Email",
      value: maskEmail(user?.email!),
      editable: true,
    },
    {
      id: "dob",
      label: "Date of Birth",
      value: maskDateOfBirth(user?.dob!) || "Not set",
    },
    {
      id: "gender",
      label: "Gender",
      value: user?.gender || "Not set",
    },
    {
      id: "address",
      label: "Address",
      value: `${user?.address}, ${user?.lga}, ${user?.state}` || "Not set",
      editable: true,
    },
  ];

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
      const asset = result.assets[0];

      try {
        setUploadingImage(true);
        const ext = asset.uri.split(".").pop()?.toLowerCase() || "jpg";
        const formData = new FormData();
        formData.append("avatar", {
          uri: asset.uri,
          name: asset.fileName ?? `avatar.${ext}`,
          type: asset.mimeType ?? (ext === "png" ? "image/png" : "image/jpeg"),
        } as any);

        const res = await fetch(`${BASE_URL}/user/avatar`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            // do NOT set Content-Type; fetch adds the multipart boundary itself
          },
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          showToast({
            type: "error",
            message:
              data.errors?.avatar?.[0] ??
              data.error ??
              data.message ??
              "Failed to upload photo",
          });
          return;
        }

        setProfileImage(asset.uri);
        setImageLoading(true);
        setUser((prev) => (prev ? { ...prev, avatar: asset.uri } : prev));
      } catch (error) {
        console.error("Error uploading image:", error);
        showToast({
          type: "error",
          message: "Something went wrong. Try again.",
        });
      } finally {
        setUploadingImage(false);
      }
    }
  }, [showToast, token]);

  return (
    <SafeAreaView className="bg-background-dark flex-1">
      <ScrollView className="h-full" keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="flex flex-row justify-between items-center p-4 bg-background-dark-100">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            className="flex flex-row gap-2"
          >
            <ArrowLeft color="white" size={20} />
            <Text className="font-PoppinsMedium text-foreground-dark text-base">
              My Profile
            </Text>
          </TouchableOpacity>
        </View>
        {/* Content */}
        <View className="p-5 gap-6">
          <View className="rounded bg-background-dark-100 p-4">
            <TouchableOpacity
              onPress={handlePickImage}
              className="flex-row justify-center items-center mt-2 w-24 h-24 rounded-full mx-auto border border-border relative"
              activeOpacity={0.8}
              disabled={isSpinning}
            >
              <Image
                source={
                  profileImage ? { uri: profileImage } : images.defaultProfile
                }
                className={cn(
                  "w-full h-full rounded-full",
                  isSpinning && "opacity-50",
                )}
                resizeMode="cover"
                onLoadStart={() => setImageLoading(true)}
                onLoadEnd={() => setImageLoading(false)}
              />
              {isSpinning && (
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    width: 104,
                    height: 104,
                    borderRadius: 50,
                    borderStyle: "dotted",
                    borderWidth: 2,
                    borderColor: "transparent",
                    borderTopColor: "#065f46",
                    borderRightColor: "#166534",
                    transform: [
                      {
                        rotate: spin.interpolate({
                          inputRange: [0, 1],
                          outputRange: ["0deg", "360deg"],
                        }),
                      },
                    ],
                  }}
                />
              )}
              {!isSpinning && (
                <View className="absolute bottom-1 right-1">
                  <Camera
                    size={20}
                    fill="white"
                    color="#0D0F10"
                    strokeWidth={1}
                  />
                </View>
              )}
            </TouchableOpacity>
            <Text className="uppercase text-foreground-dark text-center mt-2 font-PoppinsMedium tracking-wider">
              {getUserName(user?.name)}
            </Text>
            <TouchableOpacity activeOpacity={0.8} className="mt-4">
              <Divider />
              <View className="flex-row justify-between items-center my-2">
                <Text className="text-[13px] font-PoppinsMedium text-foreground-muted-dark">
                  Account Level
                </Text>

                <View className="flex-row items-center gap-2">
                  <Text className="font-PoppinsMedium text-[13px] text-foreground-dark">
                    Level {user?.level}
                  </Text>
                  <TouchableOpacity
                    className="flex-row items-center bg-brand/40 border border-brand py-1 px-2 mb-1 rounded-full"
                    activeOpacity={0.8}
                    onPress={() =>
                      user?.level === 1
                        ? router.push("/fund")
                        : router.push("/rewards")
                    }
                  >
                    <Text className="font-PoppinsRegular text-xs text-foreground-muted-dark">
                      Upgrade
                    </Text>
                    <ChevronRight size={14} color="#9ca3af" />
                  </TouchableOpacity>
                </View>
              </View>
              <Divider />
            </TouchableOpacity>
            {user?.level === 1 ? (
              <View className="mt-2 flex-row gap-1 items-center">
                <Ionicons name="information-circle" color="#9ca3af" size={14} />
                <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                  You can immediately upgrade to level 2 by making the first
                  deposit to your uTill wallet
                </Text>
              </View>
            ) : (
              <View className="mt-2 flex-row gap-1 items-center">
                <Ionicons name="information-circle" color="#9ca3af" size={14} />
                <Text className="text-xs font-PoppinsRegular text-foreground-muted-dark">
                  Upgrade to the next level by earning enough points.
                </Text>
              </View>
            )}
          </View>
          <View className="rounded bg-background-dark-100 px-4 py-1">
            {settingsInfo.map(({ id, label, value, editable }, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                onPress={() =>
                  editable && router.push(`/profile/edit?field=${id}`)
                }
              >
                <View className="flex-row justify-between items-center py-[15px]">
                  <Text className="text-[13px] font-PoppinsMedium text-foreground-muted-dark">
                    {label}
                  </Text>

                  <View className="flex-row items-center gap-2">
                    <Text
                      className={cn(
                        "font-PoppinsMedium text-[13px] text-foreground-dark",
                        id !== "email" && "capitalize",
                      )}
                    >
                      {value}
                    </Text>
                    {editable && <ChevronRight size={14} color="#9ca3af" />}
                  </View>
                </View>
                {index < settingsInfo.length - 1 && <Divider />}
              </TouchableOpacity>
            ))}
          </View>
          <View className="flex-row items-start gap-2 bg-brand/20 border-l-4 border-brand p-3 rounded w-full flex-wrap">
            <Ionicons name="information-circle" size={16} color="#6b7280" />
            <Text className="text-foreground-muted-dark font-PoppinsRegular text-xs">
              You can only change any of the editable account details, once
              every 30 days. This operation can only be executed five times in a
              lifetime, unless in exceptional cases.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
