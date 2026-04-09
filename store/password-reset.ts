import { create } from "zustand";

interface PasswordResetState {
  email: string | null;
  setEmail: (email: string) => void;
}

const usePasswordResetStore = create<PasswordResetState>((set) => ({
  email: null,
  setEmail: (email) => set(() => ({ email })),
}));

export default usePasswordResetStore;
