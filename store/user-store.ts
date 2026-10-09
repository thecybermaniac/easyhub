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
      clearUser: () => {
        set({ user: null });
        useUserStore.persist.clearStorage();
      },
    }),
    {
      name: "user-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
