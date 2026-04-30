import { Transaction } from "@/types/type";

export const services = [
  {
    title: "airtime",
    icon: "call-outline",
  },
  {
    title: "internet",
    icon: "globe-outline",
  },
  {
    title: "data",
    icon: "wifi-outline",
  },
  {
    title: "education",
    icon: "book-outline",
  },
  {
    title: "betting",
    icon: "football-outline",
  },
  {
    title: "power",
    icon: "bulb-outline",
  },
  {
    title: "TV",
    icon: "tv-outline",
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
