import { DataVariationsStore } from "@/types/type";
import { create } from "zustand";

export const useDataVariationsStore = create<DataVariationsStore>((set) => ({
  dataVariations: [],
  setDataVariations: (dataVariations) => set(() => ({ dataVariations })),
}));
