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
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  balance: string;
  points: string;
  level: number;
  referral_code: string;
  dob: string;
  address: string;
  state: string;
  lga: string;
  gender: string;
  settings?: {
    login_preference?: "remember_me" | "always_require" | "inactivity";
    showBalance?: boolean;
    pref_airtime?: string;
    pref_data?: string;
    pref_tv?: string;
    pref_electricity?: string;
  };
}

export interface UserStore {
  user: User | null;
  setUser: (user: User | null | ((prev: User | null) => User | null)) => void;
  clearUser: () => void;
}

export type CarrierInfo = {
  carrier: string;
  valid: boolean;
  line_type: string | null;
};

export type ServicesTypes = {
  serviceId:
    | "airtime"
    | "data"
    | "betting"
    | "cable tv"
    | "electricity"
    | "education"
    | "airtime2cash"
    | "internet";
};

export type TVVariation = {
  variation_id: number;
  service_name: string;
  service_id: string;
  package_name: string;
  price: string;
  availability: string;
};

export type SubscriptionType = {
  title: string;
  description: string;
  key: "renew" | "change" | "startimes";
};

export interface StoredCardAuthorization {
  authorization_code: string;
  card_type: string;
  last4: string;
  exp_month: string;
  exp_year: string;
  bin: string;
  bank: string;
  signature: string;
  reusable: boolean;
  country_code: string;
  account_name: string | null;
  email: string;
}

export interface DataVariations {
  id: number;
  variation_id: number;
  bundle_name: string;
  service_id: string;
  validity: string;
  category: string;
  price: string;
  sale_price: string;
}

export interface DataVariationsStore {
  dataVariations: DataVariations[];
  setDataVariations: (dataVariations: DataVariations[]) => void;
}
