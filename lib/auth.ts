import { TokenCache } from "@clerk/expo";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { appwriteConfig, db } from "./appwrite/config";

const createTokenCache = (): TokenCache => {
  return {
    getToken: async (key: string) => {
      try {
        const item = await SecureStore.getItemAsync(key);
        if (item) {
          console.log(`${key} was used 🔐 \n`);
        } else {
          console.log("No values stored under key: " + key);
        }
        return item;
      } catch (error) {
        console.error("secure store get item error: ", error);
        await SecureStore.deleteItemAsync(key);
        return null;
      }
    },
    saveToken: (key: string, token: string) => {
      return SecureStore.setItemAsync(key, token);
    },
  };
};

// SecureStore is not supported on the web
export const tokenCache =
  Platform.OS !== "web" ? createTokenCache() : undefined;

export const googleOAuth = async (
  startSSOFlow: any,
  isDarkMode: boolean,
  setUser: any,
) => {
  try {
    const { createdSessionId, signUp, setActive } = await startSSOFlow({
      strategy: "oauth_google",
      redirectUrl: Linking.createURL("/(root)/(tabs)", {
        scheme: "vtuapp",
      }),
    });

    if (createdSessionId) {
      if (setActive) {
        await setActive!({ session: createdSessionId });

        if (signUp.createdUserId) {
          const userSettings = {
            showBalance: true,
            darkMode: isDarkMode,
          };
          await db.createRow({
            databaseId: appwriteConfig.dbId,
            tableId: "users",
            rowId: signUp.createdUserId || "",
            data: {
              name: signUp.firstName + " " + signUp.lastName,
              email: signUp.emailAddress,
              settings: JSON.stringify(userSettings),
            },
          });

          const normalizedUserData = {
            $id: signUp?.createdUserId || "",
            name: signUp?.firstName + " " + signUp?.lastName || "",
            email: signUp?.emailAddressc || "",
            balance: "0.00",
            settings: userSettings,
          };

          setUser(normalizedUserData);
        }

        return {
          success: true,
          code: "success",
          message: "You have been successfully authenticated",
        };
      }
    }

    return {
      success: false,
      code: "failed",
      message: "An error occurred",
    };
  } catch (error: any) {
    console.log(error);

    return {
      success: false,
      code: error.code,
      message: error?.errors[0]?.longMessage,
    };
  }
};
