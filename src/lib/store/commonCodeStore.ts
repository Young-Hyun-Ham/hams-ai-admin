import { create } from 'zustand';

import { commonCodeService } from '../api/services/commonCodeService';
import { MasterData } from '../types/commonCode';

interface MasterCodeState {
  cache: Record<string, MasterData>;
  loading: Record<string, boolean>;

  fetchData: (code: string) => Promise<MasterData | null>;
}

export const useCommonCodeStore = create<MasterCodeState>((set, get) => ({
  cache: {},
  loading: {},
  fetchData: async (code) => {
    const { cache, loading } = get();

    if (cache[code]) return cache[code];
    if (loading[code]) return null;

    set((state) => ({ loading: { ...state.loading, [code]: true } }));

    try {
      const data = await commonCodeService.getDataFromCommonCode(code);

      set((state) => ({
        cache: { ...state.cache, [code]: data },
        loading: { ...state.loading, [code]: false },
      }));

      return data;
    } catch (error) {
      console.error(error);
      set((state) => ({ loading: { ...state.loading, [code]: false } }));
      return null;
    }
  },
}));
