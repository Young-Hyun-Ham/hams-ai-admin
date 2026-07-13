import { create } from 'zustand';

import { SearchRouterRow } from '@/lib/types/apiAgent';

type ModuleState = {
  routerSearchParams: SearchRouterRow | null;
  setRouterSearchParams: (routerSearchParams: SearchRouterRow | null) => void;
};

export const useRouterStore = create<ModuleState>((set) => ({
  routerSearchParams: null,
  setRouterSearchParams: (newRouter) => set({ routerSearchParams: newRouter }),
}));
