// @/lib/store/scenarioStore.ts
import { create } from 'zustand';

type ScenarioState = {
  categoryId: string | null;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
};

export const useScenarioStore = create<ScenarioState>((set, get) => ({
  categoryId: null,
  isLoading: false,
  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),
}));
