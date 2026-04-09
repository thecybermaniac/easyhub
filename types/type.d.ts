declare interface SignUpState {
  userData: {
    phoneNumber: string | null;
    invitationCode?: string | null;
  } | null;
  setUserData: ({
    phoneNumber,
    invitationCode,
  }: {
    phoneNumber: string | null;
    invitationCode?: string | null;
  }) => void;
}
