'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface AuthState {
  isAuthenticated: boolean;
  isLoggedIn: boolean;
  user: {
    id: string;
    username: string;
    email: string;
  } | null;
  token: string | null;
  login: (
    user: { id: string; username: string; email: string },
    token: string,
  ) => void;
  logout: () => void;
  checkAuth: () => boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      isLoggedIn: false,
      user: null,
      token: null,
      _hasHydrated: false,
      login: (user, token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('authToken', token);
        }
        set({ user, token, isAuthenticated: true, isLoggedIn: true });
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('authToken');
        }
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoggedIn: false,
        });
      },
      checkAuth: () => {
        if (typeof window === 'undefined') return false;

        const token = localStorage.getItem('authToken');
        const state = get();

        // 상태가 이미 올바르면 set 호출하지 않음 (리렌더링 방지)
        const shouldBeLoggedIn = !!token;

        if (shouldBeLoggedIn !== state.isLoggedIn) {
          // 상태가 다를 때만 업데이트
          if (shouldBeLoggedIn) {
            set({ isAuthenticated: true, isLoggedIn: true });
          } else {
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoggedIn: false,
            });
          }
        }

        return shouldBeLoggedIn;
      },
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      // persist 최적화: 일부 필드만 저장
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        isLoggedIn: state.isLoggedIn,
      }),
    },
  ),
);
