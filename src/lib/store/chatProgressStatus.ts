// @/lib/store/scenarioStore.ts
import { create } from 'zustand';

type ChatProgStsState = {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
};

export const useChatProgStsStore = create<ChatProgStsState>((set, get) => ({
  isLoading: false,
  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),
}));
