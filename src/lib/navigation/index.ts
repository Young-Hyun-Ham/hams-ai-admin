// 메인 export 파일
export { navigationManager, NavigationManager } from './navigationManager';
export type {
  NavigationItem,
  NavigationConfig,
  NavigationManagerOptions,
} from './types';
export * from './utils';

import { navigationManager } from './navigationManager';

import type { NavigationItem } from './types';

// 편의를 위한 함수들
export const getNavigationItems = async (): Promise<NavigationItem[]> => {
  await navigationManager.initialize();
  return navigationManager.getNavigationItems();
};

export const getFilteredNavigationItems = async (
  permissions: string[],
): Promise<NavigationItem[]> => {
  await navigationManager.initialize();
  return navigationManager.getFilteredNavigation(permissions);
};

export const getNavigationItem = async (
  id: string,
): Promise<NavigationItem | null> => {
  await navigationManager.initialize();
  return navigationManager.getNavigationItem(id);
};

export const getNavigationByPath = async (
  path: string,
): Promise<NavigationItem | null> => {
  await navigationManager.initialize();
  return navigationManager.getNavigationByPath(path);
};

export const refreshNavigation = async (): Promise<void> => {
  return navigationManager.refresh();
};
