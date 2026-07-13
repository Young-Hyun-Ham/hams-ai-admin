import { create } from 'zustand';

interface StreamState {
  isLoading: boolean;
  isAwaitingResponse: boolean;
  waitingText: string;

  setIsLoading: (isLoading: boolean) => void;
  setAwaitingResponse: (awaiting: boolean) => void;
  setWaitingText: (text: string) => void;
}

export const useStreamStore = create<StreamState>((set) => ({
  isLoading: false,
  isAwaitingResponse: false,
  waitingText: '',

  setIsLoading: (isLoading: boolean) => set({ isLoading }),
  setAwaitingResponse: (awaiting: boolean) =>
    set({ isAwaitingResponse: awaiting }),
  setWaitingText: (text: string) => set({ waitingText: text }),
}));
