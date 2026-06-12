import { Coupon } from "@/components/CouponModal";
import { ElectricityProvider } from "@/components/ElectricitySheet";
import { Ban, Bell, History, Lock, Network, User } from "lucide-react-native";

export const services = [
  {
    title: "airtime",
    icon: "call-outline",
  },
  {
    title: "betting",
    icon: "football",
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
    title: "cable TV",
    icon: "tv-outline",
  },
  {
    title: "airtime2cash",
    icon: "sync",
  },
  {
    title: "electricity",
    icon: "bulb-outline",
  },
  {
    title: "internet",
    icon: "globe",
  },
];

export const bettingPlatforms = [
  "1xBet",
  "Bet9ja",
  "BetKing",
  "LiveScoreBet",
  "MerryBet",
  "NaijaBet",
  "BangBet",
  "BetLand",
  "BetLion",
  "CloudBet",
  "NairaBet",
  "SupaBet",
];

export const ELECTRICITY_PROVIDERS: ElectricityProvider[] = [
  {
    id: "aba-electric",
    name: "Aba Electricity",
    image: "https://abapower.com/logo.png",
  },
  {
    id: "abuja-electric",
    name: "Abuja Electricity",
    image: "https://nerc.gov.ng/wp-content/uploads/2024/04/Artboard-3.png",
  },
  {
    id: "benin-electric",
    name: "Benin Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb8W16Z_MMng4r6RfkelaKuSfCkKGUTaEpOQ&s",
  },
  {
    id: "eko-electric ",
    name: "Eko Electricity",
    image:
      "https://images.crunchbase.com/image/upload/c_pad,h_256,w_256,f_auto,q_auto:eco,dpr_1/kkx7gybv0zzeheipshnj?ik-sanitizeSvg=true",
  },
  {
    id: "enugu-electric",
    name: "Enugu Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgxhNVpkFZgJ9KeRty6P4N4QDI7EkwgGb3mQ&s",
  },
  {
    id: "ibadan-electric",
    name: "Ibadan Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnpU2-RwCZVmMLVlj-hFd_k6sBnxzemkD__w&s",
  },
  {
    id: "ikeja-electric",
    name: "Ikeja Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmAQSNrVnK7RtJgm7NFnKiP3XKfvl8BBIbEw&s",
  },
  {
    id: "jos-electric",
    name: "Jos Electricity",
    image:
      "https://pbs.twimg.com/profile_images/1504043494389829632/NEdZB_kA_400x400.jpg",
  },
  {
    id: "kaduna-electric",
    name: "Kaduna Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNG7zor5MbIm3di44lL51qAIMQIt-bqrlPZA&s",
  },
  {
    id: "kano-electric",
    name: "Kano Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRH2CEcklXt49QwhxToec9puOc1hAiYxg40hA&s",
  },
  {
    id: "portharcourt-electric",
    name: "Port Harcourt Electricity",
    image: "https://pairgate.com/images/partners/phed_ng.webp",
  },
  {
    id: "yola-electric",
    name: "Yola Electricity",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdetOBuUodzK4QU13Kmfnr9RRmaKe2ap91tQ&s",
  },
];

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    id: "coupon_1",
    title: "₦100 Electricity Coupon",
    description: "Get ₦100 off your next data subscription.",
    discount: 100,
    badge: "₦100 off",
    expiry: "Expires Dec 31, 2025",
    service: "power",
  },
  {
    id: "coupon_2",
    title: "New User Bonus",
    description: "First-time service discount for new users.",
    discount: 50,
    badge: "₦50 off",
    expiry: "Expires Jan 15, 2026",
    service: "power",
  },
];

export const settingsCategories = [
  {
    id: "personal",
    title: "personal information",
    description: "Edit your personal information",
    icon: User,
  },
  {
    id: "transactions",
    title: "transaction history",
    description: "View all your transactions and get account statement",
    icon: History,
  },
  {
    id: "services",
    title: "service preferences",
    description: "Set a primary account for each service",
    icon: Network,
  },
  {
    id: "notifications",
    title: "Notifications",
    description:
      "Set service reminders and manage the types of notifications you recieve from us",
    icon: Bell,
  },
  {
    id: "security",
    title: "account Security",
    description: "Manage your password and secure your account",
    icon: Lock,
  },
  {
    id: "deactivate",
    title: "deactivate account",
    description: "Deactivate or delete your account permanently",
    icon: Ban,
  },
];

export const CARD_AUTH_STORE_KEY = "easyhub_card_authorization";

export const testData = [
  {
    id: 1,
    variation_id: 1,
    bundle_name: "1.5GB Daily Plan",
    service_id: "mtn",
    validity: "1 Day",
    price: 800,
    sale_price: 750,
    source_id: "vtu.ng",
    category: "daily",
  },
];
