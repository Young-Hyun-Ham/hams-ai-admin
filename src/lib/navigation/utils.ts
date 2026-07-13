import type { NavigationItem, NavigationConfig } from './types';

export const buildNavigationTree = (
  configs: NavigationConfig[],
): NavigationItem[] => {
  const itemMap = new Map<string, NavigationConfig>();

  // 활성화된 아이템만 맵에 저장
  configs.forEach((config) => {
    if (config.isActive) {
      itemMap.set(config.id, config);
    }
  });

  // 루트 아이템들 찾기 (parentId가 없는 것들)
  const rootItems = configs
    .filter((item) => !item.parentId && item.isActive)
    .sort((a, b) => a.order - b.order);

  // 재귀적으로 트리 구성
  const buildItem = (config: NavigationConfig): NavigationItem => {
    const children = Array.from(itemMap.values())
      .filter((item) => item.parentId === config.id)
      .sort((a, b) => a.order - b.order)
      .map((child) => buildItem(child));
    return {
      id: config.id,
      label: config.label,
      description: config.description,
      path: config.path,
      icon: config.icon,
      index: config.order,
      children: children.length > 0 ? children : undefined,
      permissions: config.permissions,
      metadata: config.metadata,
    };
  };

  return rootItems.map((item) => buildItem(item));
};

export const findNavigationItem = (
  items: NavigationItem[],
  id: string,
): NavigationItem | null => {
  for (const item of items) {
    if (item.id === id) {
      return item;
    }

    if (item.children) {
      const found = findNavigationItem(item.children, id);
      if (found) {
        return found;
      }
    }
  }

  return null;
};

export const filterByPermissions = (
  items: NavigationItem[],
  permissions: string[],
): NavigationItem[] => {
  return items
    .filter((item) => {
      // 권한이 설정되지 않은 경우 모든 사용자에게 표시
      if (!item.permissions || item.permissions.length === 0) {
        return true;
      }
      // 사용자가 필요한 권한 중 하나라도 가지고 있으면 표시
      return item.permissions.some((permission) =>
        permissions.includes(permission),
      );
    })
    .map((item) => ({
      ...item,
      children: item.children
        ? filterByPermissions(item.children, permissions)
        : undefined,
    }))
    .filter((item) => {
      // 자식이 있는 경우, 자식이 하나 이상 있어야 표시
      if (item.children !== undefined) {
        return item.children.length > 0;
      }
      return true;
    });
};

export const flattenNavigationItems = (
  items: NavigationItem[],
): NavigationItem[] => {
  const flattened: NavigationItem[] = [];

  const flatten = (itemList: NavigationItem[]) => {
    itemList.forEach((item) => {
      flattened.push({ ...item, children: undefined }); // children 제거
      if (item.children) {
        flatten(item.children);
      }
    });
  };

  flatten(items);
  return flattened;
};

// 네비게이션 경로 생성 (브레드크럼용)
export const getNavigationPath = (
  items: NavigationItem[],
  targetId: string,
): NavigationItem[] => {
  const findPath = (
    itemList: NavigationItem[],
    path: NavigationItem[] = [],
  ): NavigationItem[] | null => {
    for (const item of itemList) {
      const currentPath = [...path, item];

      if (item.id === targetId) {
        return currentPath;
      }

      if (item.children) {
        const foundPath = findPath(item.children, currentPath);
        if (foundPath) {
          return foundPath;
        }
      }
    }

    return null;
  };

  return findPath(items) || [];
};

// 네비게이션 아이템을 경로별로 인덱싱
export const indexNavigationByPath = (
  items: NavigationItem[],
): Map<string, NavigationItem> => {
  const index = new Map<string, NavigationItem>();

  const indexItem = (item: NavigationItem) => {
    if (item.path) {
      index.set(item.path, item);
    }

    if (item.children) {
      item.children.forEach((child) => indexItem(child));
    }
  };

  items.forEach((item) => indexItem(item));
  return index;
};

// 네비게이션 트리 검증
export const validateNavigationTree = (
  items: NavigationItem[],
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const ids = new Set<string>();

  const validate = (itemList: NavigationItem[], parentPath = '') => {
    itemList.forEach((item, index) => {
      const currentPath = parentPath ? `${parentPath}.${index}` : `${index}`;

      // ID 중복 검사
      if (ids.has(item.id)) {
        errors.push(`Duplicate ID found: ${item.id} at ${currentPath}`);
      } else {
        ids.add(item.id);
      }

      // 필수 필드 검사
      if (!item.label || item.label.trim() === '') {
        errors.push(`Empty label found at ${currentPath}`);
      }

      // 자식 아이템 검증
      if (item.children && item.children.length > 0) {
        validate(item.children, currentPath);
      }
    });
  };

  validate(items);

  return {
    isValid: errors.length === 0,
    errors,
  };
};
