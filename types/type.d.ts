import { type IconBase } from "@/constants";

declare type Result = { success: boolean; data: any };

declare interface Transaction {
  status: "pending" | "successful" | "failed";
  label: string;
  icon: IconBase;
  date: string;
  amount: string;
}
