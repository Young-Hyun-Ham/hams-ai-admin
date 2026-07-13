// @/lib/utils/categoryUtil.ts
'use client';

import { CategoryMenuTreeItem, CategoryTable } from '@/lib/types/category';

export function buildMenuTree(categories: CategoryTable[]) {
  const nodeMap = new Map();

  // 1. 모든 노드를 Map에 추가하고 기본 구조를 설정합니다.
  categories.forEach((category) => {
    nodeMap.set(category.id, {
      id: category.id,
      label: category.name,
      index: 0,
      children: [],
    });
  });

  const tree: CategoryMenuTreeItem[] = [];

  // 2. 각 노드를 순회하며 부모-자식 관계를 설정합니다.
  categories.forEach((category) => {
    const node = nodeMap.get(category.id);

    if (category.parent_id === null) {
      node.index = tree.length;
      tree.push(node);
    } else {
      const parent = nodeMap.get(category.parent_id);
      if (parent) {
        node.index = parent.children.length;
        parent.children.push(node);
      }
    }
  });

  return tree;
}

export function getInitialSelection(items: CategoryMenuTreeItem[]): {
  selected: CategoryMenuTreeItem | null;
  expandedIds: string[];
} {
  if (!items || items.length === 0) {
    return { selected: null, expandedIds: [] };
  }
  const first = [...items].sort((a, b) => a.index - b.index)[0];
  if (first.children && first.children.length > 0) {
    const firstChild = [...first.children].sort((a, b) => a.index - b.index)[0];
    return { selected: firstChild, expandedIds: [first.id] };
  }
  return { selected: first, expandedIds: [] };
}
