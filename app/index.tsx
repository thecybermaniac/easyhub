import { appwriteConfig, db } from "@/lib/appwrite/config";
import { useUserStore } from "@/store/user-store";
import { User } from "@/types/type";
import { useAuth, useUser } from "@clerk/expo";
import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

const Home = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const { user: clerkUser } = useUser();
  const { setUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!clerkUser) {
        setIsLoading(false);
        return;
      }
      try {
        const userResponse = await db.getRow({
          databaseId: appwriteConfig.dbId,
          tableId: "users",
          rowId: clerkUser.id,
        });
        setUser(userResponse as unknown as User);
      } catch (error: any) {
        throw new Error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [clerkUser]);

  if (isLoading || !isLoaded) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (isSignedIn) {
    return <Redirect href="/(root)/(tabs)" />;
  }

  return <Redirect href="/(auth)/welcome" />;
};

export default Home;
