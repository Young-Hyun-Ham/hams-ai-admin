import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { GetLanguage } from '@/lib/types/language';

interface LanguageState {
  currentLanguage: string;
  languages: GetLanguage[];
  setLanguage: (language: string) => void;
  setLanguages: (languages: GetLanguage[]) => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (
      set: (
        state:
          | Partial<LanguageState>
          | ((state: LanguageState) => Partial<LanguageState>),
      ) => void,
    ) => ({
      currentLanguage: 'ko', // 기본 언어
      languages: [],
      _hasHydrated: false,
      setLanguage: (language: string) => {
        set({ currentLanguage: language });
        // HTML lang 속성 업데이트
        if (typeof document !== 'undefined') {
          document.documentElement.lang = language;
        }
      },
      setLanguages: (languages: GetLanguage[]) => set({ languages }),
      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
    }),
    {
      name: 'language-storage',
      onRehydrateStorage: () => (state: LanguageState | undefined) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
