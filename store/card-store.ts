import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface UserCard {
  id: number;
  authorization_code: string;
  bank: string | null;
  card_type: string | null;
  brand: string | null;
  last4: string;
  exp_month: string;
  exp_year: string;
  reusable: boolean;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

interface CardStoreState {
  cards: UserCard[];
  isLoading: boolean;
  hasFetched: boolean;
  error: string | null;

  /** Fetches cards from the backend. Skips the network call if cards were
   *  already fetched previously (and persisted), unless `force` is true. */
  fetchCards: (token: string, force?: boolean) => Promise<void>;

  /** Adds/updates a card locally (e.g. right after linking a new card). */
  addCard: (card: UserCard) => void;

  /** Deletes a card on the backend, then removes it locally on success. */
  deleteCard: (token: string, cardId: number) => Promise<boolean>;

  /** Clears all local card state, e.g. on logout. */
  clearCards: () => void;
}

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const useCardStore = create<CardStoreState>()(
  persist(
    (set, get) => ({
      cards: [],
      isLoading: false,
      hasFetched: false,
      error: null,

      fetchCards: async (token, force = false) => {
        if (get().hasFetched && !force) return;

        set({ isLoading: true, error: null });
        try {
          const result = await fetch(`${BASE_URL}/cards/list`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await result.json();

          if (data?.success) {
            set({ cards: data.cards ?? [], hasFetched: true });
          } else {
            set({ error: data?.message ?? "Failed to load saved cards." });
          }
        } catch {
          // Network failure — keep whatever is already cached locally
          set({ error: "Failed to load saved cards." });
        } finally {
          set({ isLoading: false });
        }
      },

      addCard: (card) => {
        set((state) => ({
          cards: [card, ...state.cards.filter((c) => c.id !== card.id)],
          hasFetched: true,
        }));
      },

      deleteCard: async (token, cardId) => {
        try {
          const result = await fetch(`${BASE_URL}/cards/delete/${cardId}`, {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await result.json();

          if (data?.success) {
            set((state) => ({
              cards: state.cards.filter((c) => c.id !== cardId),
            }));
            return true;
          }

          set({ error: data?.message ?? "Failed to delete card." });
          return false;
        } catch {
          set({ error: "Failed to delete card." });
          return false;
        }
      },

      clearCards: () => set({ cards: [], hasFetched: false, error: null }),
    }),
    {
      name: "card-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        cards: state.cards,
        hasFetched: state.hasFetched,
      }),
    },
  ),
);
