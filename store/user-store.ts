import { UserStore } from "@/types/type";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        set((state) => ({
          user: typeof user === "function" ? user(state.user) : user,
        }));
      },
    }),
    {
      name: "user-storage", // key in device storage
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
