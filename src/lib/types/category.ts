// @/lib/types/category.ts
/**
 * [인수인계 보강 - 타입/직렬화]
 * - 답변관리 > 카테고리에서 사용하는 타입
 */
type MenuSubLayerType = 'Add' | 'Rename' | 'Delete';
type CategoryType = 'S' | 'I';

type CategoryFilter = {
  type?: string;
  name?: string;
};

interface CategoryTable {
  no?: number;
  id: string;
  parent_id: string;
  name: string;
  path: string;
  lev: number;
  div: string;
  project_id: string;
  tenant_id: string;
  stage_id: string;
  depth?: number;
}

type CategoryMenuTreeItem = {
  id: string;
  index: number;
  label: string;
  children: CategoryMenuTreeItem[];
};

export type {
  CategoryTable,
  CategoryType,
  CategoryFilter,
  CategoryMenuTreeItem,
  MenuSubLayerType,
};
