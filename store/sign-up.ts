import { create } from "zustand";

const useSignUpStore = create<SignUpState>((set) => ({
  userData: null,
  setUserData: (data) =>
    set(() => ({
      userData: data,
    })),
}));

export default useSignUpStore;
