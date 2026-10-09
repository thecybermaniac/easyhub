import { create } from "zustand";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export interface UserTask {
  id: number;
  title: string;
  description: string;
  icon: string;
  link: string | null;
  type: string;
  reward: number;
  status: "pending" | "completed";
}

interface QuickActionsState {
  tasks: UserTask[];
  hasLoaded: boolean;

  fetchTasks: (token: string) => Promise<void>;
  removeTask: (id: number) => void;
  reset: () => void;
}

export const useQuickActionsStore = create<QuickActionsState>((set) => ({
  tasks: [],
  hasLoaded: false,

  fetchTasks: async (token) => {
    if (!token) return;

    try {
      const res = await fetch(`${BASE_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;

      const data = await res.json();
      const pendingTasks: UserTask[] = (data.tasks ?? []).filter(
        (t: UserTask) => t.status === "pending",
      );

      set({ tasks: pendingTasks, hasLoaded: true });
    } catch (error) {
      console.log("[QuickActionsStore] Fetch error:", error);
    }
  },

  // Called after a task is completed — removes it from the slider instantly.
  removeTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));
  },

  reset: () => {
    set({ tasks: [], hasLoaded: false });
  },
}));
