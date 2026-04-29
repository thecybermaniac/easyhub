import { Account, Client, Functions, TablesDB } from "react-native-appwrite";

export const appwriteConfig = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_ID!,
  platform: process.env.EXPO_PUBLIC_APPWRITE_PLATFORM!,
  dbId: process.env.EXPO_PUBLIC_APPWRITE_DB_ID!,
};

const client = new Client();
client
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId)
  .setPlatform(appwriteConfig.platform);

export const db = new TablesDB(client);
export const functions = new Functions(client);
export const account = new Account(client);
