import { type IconBase } from "@/constants";

declare type Result = { success: boolean; data: any };

declare interface Transaction {
  status: "pending" | "successful" | "failed";
  label: string;
  icon: IconBase;
  date: string;
  amount: string;
}

declare interface User {
  $id: string;
  name: string;
  email: string;
  balance: string;
  refCode?: string;
  invitedCode?: string;
  avatar?: string;
  phone?: string;
  settings: {
    showBalance: boolean;
    darkMode: boolean | null;
  };
  $updatedAt: string;
  login_preference: "remember" | "always" | "timeout";
  pref_airtime?: string;
  pref_data?: string;
  pref_tv?: string;
  pref_electricity?: string;
}

export interface UserStore {
  user: User | null;
  setUser: (user: User | null | ((prev: User | null) => User | null)) => void;
}

export type CarrierInfo = {
  carrier: string;
  valid: boolean;
  line_type: string | null;
};

export type ServicesTypes = {
  serviceId: "airtime" | "data" | "betting" | "tv" | "power";
};

export type DataVariation = {
  variation_id: number;
  bundle_name: string;
  service_id: "mtn" | "airtel" | "glo" | "9mobile";
  validity: string;
  price: number;
  source_id: string;
  sale_price: number;
  category: "monthly" | "weekly" | "daily";
  is_hot_deal?: boolean;
  points: number;
};

export type TVVariation = {
  variation_id: number;
  service_name: string;
  service_id: string;
  package_bouquet: string;
  price: string;
  availability: string;
};

export type SubscriptionType = {
  title: string;
  description: string;
  key: "renew" | "change" | "startimes";
};
