import { services } from "@/constants/data";
import { clsx, type ClassValue } from "clsx";
import * as Crypto from "expo-crypto";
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
  if (slug === "mtn") return require("@/assets/carriers/mtn.jpg");
  if (slug === "glo") return require("@/assets/carriers/glo.png");
  if (slug === "airtel") return require("@/assets/carriers/airtel.png");
  if (slug === "9mobile") return require("@/assets/carriers/etisalat.png");
  return null;
};

export const getServiceIcon = (service: string) => {
  const found = services.find((serv) => serv.title === service);
  return found?.icon ?? null;
};

export const calculateRewardPoints = (amt: number): number => {
  if (amt < 1000) return 0;
  if (amt < 10000) return Math.ceil(amt * 0.005);
  if (amt < 20000) return Math.ceil(amt * 0.01);
  if (amt < 30000) return Math.ceil(amt * 0.015);
  if (amt < 40000) return Math.ceil(amt * 0.02);
  if (amt < 50000) return Math.ceil(amt * 0.025);
  return Math.ceil(Math.min(amt, 50000) * 0.03);
};

export const calculateDiscount = (
  amt: number,
  pointsDiscount?: number,
  applyPoints?: boolean,
  couponDiscount?: number,
) => {
  let discount = 0;

  if (pointsDiscount && applyPoints) {
    discount += pointsDiscount;
  }

  if (couponDiscount) {
    discount += couponDiscount;
  }

  return amt - discount;
};

export function generateRefCode(name: string): string {
  const prefix = name
    .trim()
    .split(" ")[0]
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 6);

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const suffix = Array.from(
    { length: 4 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");

  return `${prefix}-${suffix}`; // e.g. "JAMES-X7K2"
}

export async function hashPin(pin: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin,
  );
}

export async function verifyPin(
  inputPin: string,
  storedHash: string,
): Promise<boolean> {
  const hash = await hashPin(inputPin);
  return hash === storedHash;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  const visible = local.slice(0, 3);
  const masked = "*".repeat(local.length - 8);
  return `${visible}${masked}@${domain}`;
}

export function maskDateOfBirth(dob: string): string {
  const [, , day] = dob.split("-");
  return `****-**-${day}`;
}

export const getUserName = (name: string | undefined) => {
  return name?.split(" ")[0];
};

export const getTier = (tier: string) => {
  switch (tier) {
    case "silver":
      return { label: "Silver", color: "#94a3b8", next: "Gold", nextAt: 5000 };
    case "gold":
      return {
        label: "Gold",
        color: "#f59e0b",
        next: "Platinum",
        nextAt: 10000,
      };
    case "platinum":
      return { label: "Platinum", color: "#06b6d4", next: null, nextAt: null };
    default:
      return {
        label: "Bronze",
        color: "#b45309",
        next: "Silver",
        nextAt: 1000,
      };
  }
};

export const normalizeNumber = (text: string) => {
  return text.replace(/[^0-9]/g, "");
};

export const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
