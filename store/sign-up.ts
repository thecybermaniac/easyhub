import { create } from "zustand";

const useSignUpStore = create<SignUpState>((set) => ({
  userData: null,
  setUserData: (data) =>
    set(() => ({
      userData: {
        phoneNumber: data.phoneNumber,
        invitationCode: data.invitationCode,
      },
    })),
}));

export default useSignUpStore;
