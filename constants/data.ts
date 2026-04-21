import { Transaction } from "@/types/type";

export const services = [
  {
    title: "betting",
    icon: "football",
  },
  {
    title: "TV",
    icon: "tv-outline",
  },
  {
    title: "education",
    icon: "book-outline",
  },
  {
    title: "electricity",
    icon: "bulb-sharp",
  },
  {
    title: "internet",
    icon: "globe",
  },

  {
    title: "Travel",
    icon: "airplane",
  },
  {
    title: "shop",
    icon: "cart-outline",
  },
];

export const transactions: Transaction[] = [
  {
    status: "successful",
    label: "Airtime",
    icon: "phone",
    date: "April 18, 2026",
    amount: "200",
  },
  {
    status: "successful",
    label: "2.5GB Weekly Data Bundle",
    icon: "wifi",
    date: "April 1, 2026",
    amount: "1500",
  },
  {
    status: "failed",
    label: "JAMB 2026 PIN",
    icon: "graduation",
    date: "March 31, 2026",
    amount: "1000",
  },
  {
    status: "pending",
    label: "Airtime/NGN Conversion",
    icon: "convert",
    date: "March 20, 2026",
    amount: "3000",
  },
];

export const popularDepositMethods = [
  {
    name: "palmpay",
    image: "palmpay",
    href: {
      category: "digital wallet",
      tab: "palmpay",
    },
  },
  {
    name: "opay",
    image: "opay",
    href: {
      category: "digital wallet",
      tab: "opay",
    },
  },
  {
    name: "paystack",
    image: "paystack",
    href: {
      category: "card",
      tab: "palmpay",
    },
  },
];

export const depositMethodCategories = [
  {
    label: "card",
    icon: "card",
    link: "card",
  },
  {
    label: "digital wallet",
    icon: "wallet",
    link: "digital wallet",
  },
  {
    label: "bank transfer",
    icon: "bank",
    link: "bank transfer",
  },
  {
    label: "USSD",
    icon: "smartphone",
    link: "USSD",
  },
];
