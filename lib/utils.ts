import { services } from "@/constants/data";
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

export const getCarrierSlug = (carrier: string): string | null => {
  const c = carrier.toLowerCase();
  if (c.includes("mtn")) return "mtn";
  if (c.includes("glo")) return "glo";
  if (c.includes("airtel")) return "airtel";
  if (c.includes("9mobile") || c.includes("etisalat")) return "9mobile";
  return null;
};

export const getCarrierLogo = (carrier: string) => {
  const slug = getCarrierSlug(carrier);
  if (slug === "mtn") return require("@/assets/carriers/mtn.png");
  if (slug === "glo") return require("@/assets/carriers/glo.png");
  if (slug === "airtel") return require("@/assets/carriers/airtel.png");
  if (slug === "9mobile") return require("@/assets/carriers/etisalat.png");
  return null;
};

export const getServiceIcon = (service: string) => {
  const found = services.find((serv) => serv.title === service);
  return found?.icon ?? null;
};
