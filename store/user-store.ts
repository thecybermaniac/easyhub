import { User, UserStore } from "@/types/type";
import { create } from "zustand";

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  setUser: (user: User) => {
    set(() => ({ user }));
  },
}));
