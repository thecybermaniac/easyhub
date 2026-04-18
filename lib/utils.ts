import { clsx, type ClassValue } from "clsx";
import { Check, Hourglass, X } from "lucide-react-native";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneNumber(phoneNumber: string) {
  // Remove all non-digit characters
  let cleaned = phoneNumber.replace(/\D/g, "");

  // If it starts with '0', remove it
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }

  // Add +234 prefix
  cleaned = `+234${cleaned}`;

  // Format as (+234) XXX XXX XXXX
  const match = cleaned.match(/^\+234(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `+234 ${match[1]} ${match[2]} ${match[3]}`;
  }

  // Fallback: return raw normalized phone number
  return cleaned;
}

export const getTranxIcon = (status: "pending" | "successful" | "failed") => {
  switch (status) {
    case "pending":
      return Hourglass;
    case "successful":
      return Check;
    case "failed":
      return X;
    default:
      return Hourglass;
  }
};
