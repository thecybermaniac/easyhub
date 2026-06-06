import { consumePendingSignOut } from "@/lib/auth";
import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { useEffect } from "react";

const InitialAuthCheck = () => {
  const { signOut } = useAuth();

  useEffect(() => {
    const check = async () => {
      const should = await consumePendingSignOut();
      if (should) {
        try {
          await signOut();
        } catch (_) {}
        router.replace("/(auth)/sign-in");
      }
    };
    check();
  }, []);

  return null;
};

export default InitialAuthCheck;
