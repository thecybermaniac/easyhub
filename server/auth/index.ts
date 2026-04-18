import { formatPhoneNumber } from "@/lib/utils";
import { serverConfig } from "..";

type SignUpUser = {
  phone: string;
  username: string;
  email: string;
  password: string;
};

export const sendOTP = async (phone: string) => {
  const formattedPhone = formatPhoneNumber(phone);

  try {
    const response = await fetch(`${serverConfig.endpoint}/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ phone: formattedPhone }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.message ?? "Failed to send OTP");
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const verifyOTP = async ({
  phone,
  code,
}: {
  phone: string;
  code: string;
}) => {
  const formattedPhone = formatPhoneNumber(phone);
  try {
    const response = await fetch(`${serverConfig.endpoint}/verify-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone: formattedPhone, code }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.message ?? "Failed to verify number");
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const completeSignUp = async ({
  phone,
  username,
  email,
  password,
}: SignUpUser) => {
  const formattedPhone = formatPhoneNumber(phone);
  try {
    const response = await fetch(`${serverConfig.endpoint}/complete-signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone: formattedPhone,
        username,
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error("An error occured while registrating");
    }

    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
