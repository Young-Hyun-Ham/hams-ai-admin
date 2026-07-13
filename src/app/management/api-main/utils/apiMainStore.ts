import { create } from 'zustand';

import { ApiRouterPayload, SearchRouterRow } from '@/lib/types/apiAgent';
import { ApiInfo } from '@/lib/types/routerBuilder';
import { ModuleChunkImageMenuTreeItemProps } from '@/lib/types/chunkImage';

type ModuleState = {
  menuTree: ModuleChunkImageMenuTreeItemProps[];
  isRouteMode: boolean;
  setRouteMode: (isRoute: boolean) => void;
  isShowMainRightSection: boolean;
  setShowMainRightSection: (isRoute: boolean) => void;
  routerId: string;
  apiId: string;
  userQuestion: string;
  paramSetId: string;
  isFromOtherUI: boolean;
  setApiMainParams: (data: {
    routerId: string;
    apiId: string;
    userQuestion: string;
    paramSetId: string;
  }) => void;
  resetApiMainParams: () => void;
  savedRouter: ApiRouterPayload | null;
  saveRouter: (router: ApiRouterPayload) => void;
  routerSearchParams: SearchRouterRow | null;
  setRouterSearchParams: (routerSearchParams: SearchRouterRow | null) => void;
  appendApisToRouter: (newApis: ApiInfo[], category?: string) => void;
  clearRouter: () => void;
  clearRouterApisBySelected: () => void;
  apiInfo: ApiInfo[];
  isApiInfoLoading: boolean;
  apiInfoError: string | null;
  setMenuTree: (menu: ModuleChunkImageMenuTreeItemProps[]) => void;
  resetIsFromOtherUI: () => void;
};

export const useApiMainStore = create<ModuleState>((set) => ({
  menuTree: [],
  isRouteMode: false,
  setRouteMode: (isRoute) => set({ isRouteMode: isRoute }),
  isShowMainRightSection: false,
  setShowMainRightSection: (bool) => set({ isShowMainRightSection: bool }),
  routerId: '',
  apiId: '',
  userQuestion: '',
  paramSetId: '',
  isFromOtherUI: false,
  savedRouter: null,
  setApiMainParams: ({ routerId, apiId, userQuestion, paramSetId }) =>
    set({
      routerId,
      apiId,
      userQuestion,
      paramSetId,
      isRouteMode: !!routerId,
      isShowMainRightSection: !routerId,
      isFromOtherUI: !!routerId || !!apiId,
      apiInfo: [],
    }),
  resetApiMainParams: () =>
    set({
      routerId: '',
      apiId: '',
      userQuestion: '',
      paramSetId: '',
      isRouteMode: false,
      isShowMainRightSection: false,
      savedRouter: null,
      apiInfo: [],
    }),

  appendApisToRouter: (newApis: ApiInfo[], category?: string) =>
    set((state) => {
      if (!state.savedRouter) return state;

      const oldApis = category
        ? state.savedRouter.apis.filter((api) => api.category !== category)
        : state.savedRouter.apis;

      const updatedApis = [...oldApis, ...newApis];
      return {
        savedRouter: {
          ...state.savedRouter,
          apis: updatedApis,
        },
        apiInfo: updatedApis,
      };
    }),

  saveRouter: (newRouter) =>
    set({ savedRouter: newRouter, apiInfo: newRouter.apis || [] }),
  clearRouter: () => set({ savedRouter: null, apiInfo: [] }),

  clearRouterApisBySelected: () =>
    set((state) => {
      if (!state.savedRouter) return state;
      return {
        savedRouter: {
          ...state.savedRouter,
          apis: [],
        },
        apiInfo: [],
      };
    }),
  apiInfo: [],
  isApiInfoLoading: false,
  apiInfoError: null,
  setMenuTree: (menu) => set({ menuTree: menu }),
  routerSearchParams: null,
  setRouterSearchParams: (newRouter) => set({ routerSearchParams: newRouter }),
  resetIsFromOtherUI: () => set({ isFromOtherUI: false }),
}));
