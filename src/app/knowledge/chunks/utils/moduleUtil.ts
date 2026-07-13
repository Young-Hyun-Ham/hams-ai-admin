import type { ModuleMenuTreeItemProps } from '@/lib/types/chunk';

// 목 데이터 전용(faker) - API 연동 시 제거
import menuTree from '@/lib/constants/bsa-menu-tree';

export function getModuleMenuTree(): ModuleMenuTreeItemProps[] {
  return menuTree as ModuleMenuTreeItemProps[];
}

export function getFileType(fileName?: string): 'manual' | 'ui' | null {
  if (!fileName) return null;
  if (fileName.toLowerCase().includes('.pdf')) return 'manual';
  if (fileName.toLowerCase().includes('.png')) return 'ui';
  return null;
}
