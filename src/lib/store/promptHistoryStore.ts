// @/lib/store/dialogTaskStore.ts
import { create } from 'zustand';

type PromptHistoryState = {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
};

export const usePromptHistoryStore = create<PromptHistoryState>((set, get) => ({
  isLoading: false,
  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),
}));
