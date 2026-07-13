import { create } from 'zustand';

interface TitleState {
  titleNode: React.ReactNode | null;
  setTitleNode: (node: React.ReactNode | null) => void;
}

export const useTitleStore = create<TitleState>((set) => ({
  titleNode: null,
  setTitleNode: (node) => set({ titleNode: node }),
}));
