// @/lib/store/dialogTaskStore.ts
import { create } from 'zustand';

type DialogTaskState = {
  categoryId: string | null;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
};

export const useDialogTaskStore = create<DialogTaskState>((set, get) => ({
  categoryId: null,
  isLoading: false,
  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),
}));
