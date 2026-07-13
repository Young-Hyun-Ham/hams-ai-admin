import type {
  NavigationItem,
  NavigationConfig,
  NavigationConfigResponse,
  NavigationManagerOptions,
} from './types';

import apiClient from '@/lib/api/apiClient';

class NavigationManager {
  private navigationItems: NavigationItem[] = [];
  private flatItems: Map<string, NavigationConfig> = new Map();
  private initialized = false;
  private loading = false;
  private options: NavigationManagerOptions;
  private readyPromise: Promise<void> | null = null;

  constructor(options: NavigationManagerOptions = {}) {
    this.options = {
      enableCache: true,
      cacheTimeout: 5 * 60 * 1000, // 5분
      fallbackToDefault: true,
      ...options,
    };
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    if (this.readyPromise) return this.readyPromise;
    this.loading = true;
    this.readyPromise = (async () => {
      try {
        // FastAPI 백엔드에서 네비게이션 메뉴 데이터를 가져옴
        const useYn = 'True';
        const response = (await apiClient.get('/admin-menu', {
          params: new URLSearchParams({
            use_yn: useYn,
          }),
        })) as NavigationConfigResponse[];

        // snake_case에서 camelCase로 변환
        const configs = this.transformApiResponse(response);
        this.buildNavigationTree(configs);
        this.initialized = true;
      } catch (error) {
        console.error('Failed to load navigation from backend:', error);

        if (this.options.fallbackToDefault) {
          // 백엔드 연결 실패 시 기본값으로 fallback
          console.log('Falling back to default navigation');
          this.loadDefaultNavigation();
          this.initialized = true;
        } else {
          throw error;
        }
      } finally {
        this.loading = false;
      }
    })();
    return this.readyPromise;
  }

  // API 응답을 내부 형식으로 변환 ss
  private transformApiResponse(
    apiResponse: NavigationConfigResponse[],
  ): NavigationConfig[] {
    return apiResponse.map((item) => ({
      id: item.menu_id,
      menuValue: item.pgm_id,
      label: item.menu_nm,
      description: item.description,
      parentId: item.par_menu_id,
      order: item.menu_dsp_ord,
      isActive: item.use_yn,
      icon: item.icon,
      path: item.pgm_link,
      permissions: item.permissions,
      metadata: item.metadata,
      createdAt: item.cre_dt,
      updatedAt: item.upd_dt,
    }));
  }

  private buildNavigationTree(configs: NavigationConfig[]): void {
    // 플랫 데이터를 Map에 저장
    this.flatItems.clear();
    configs.forEach((config) => {
      if (config.isActive) {
        this.flatItems.set(config.id, config);
      }
    });

    // 계층 구조 생성
    const rootItems = configs
      .filter((item) => !item.parentId && item.isActive)
      .sort((a, b) => a.order - b.order);

    this.navigationItems = rootItems.map((item) =>
      this.buildNavigationItem(item),
    );
  }

  private buildNavigationItem(config: NavigationConfig): NavigationItem {
    const children = Array.from(this.flatItems.values())
      .filter((item) => item.parentId === config.id)
      .sort((a, b) => a.order - b.order)
      .map((child) => this.buildNavigationItem(child));
    return {
      id: config.id,
      label: config.label,
      menuValue: config.menuValue,
      description: config.description,
      parentId: config.parentId,
      path: config.path,
      icon: config.icon,
      index: config.order,
      children: children.length > 0 ? children : undefined,
      permissions: config.permissions,
      metadata: config.metadata,
    };
  }

  private loadDefaultNavigation(): void {
    // 개발 환경용 기본 네비게이션 (기존 하드코딩된 데이터의 일부)
    const defaults: NavigationConfig[] = [];

    this.buildNavigationTree(defaults);
  }

  getNavigationItems(): NavigationItem[] {
    return this.navigationItems;
  }

  getNavigationItem(id: string): NavigationItem | null {
    const findItem = (items: NavigationItem[]): NavigationItem | null => {
      for (const item of items) {
        if (item.id === id) return item;
        if (item.children) {
          const found = findItem(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    return findItem(this.navigationItems);
  }

  // 권한 기반 필터링
  getFilteredNavigation(userPermissions: string[]): NavigationItem[] {
    const filterByPermissions = (items: NavigationItem[]): NavigationItem[] => {
      return items
        .filter((item) => {
          // 권한이 설정되지 않은 경우 모든 사용자에게 표시
          if (!item.permissions || item.permissions.length === 0) return true;
          // 사용자가 필요한 권한 중 하나라도 가지고 있으면 표시
          return item.permissions.some((permission) =>
            userPermissions.includes(permission),
          );
        })
        .map((item) => ({
          ...item,
          children: item.children
            ? filterByPermissions(item.children)
            : undefined,
        }))
        .filter((item) => {
          // 자식이 있는 경우, 자식이 하나 이상 있어야 표시
          if (item.children) {
            return item.children.length > 0;
          }
          return true;
        });
    };

    return filterByPermissions(this.navigationItems);
  }

  // 카테고리별 네비게이션 조회
  getNavigationByCategory(category: string): NavigationItem[] {
    const findByCategory = (items: NavigationItem[]): NavigationItem[] => {
      const result: NavigationItem[] = [];

      items.forEach((item) => {
        if (item.metadata?.category === category) {
          result.push(item);
        }
        if (item.children) {
          result.push(...findByCategory(item.children));
        }
      });

      return result;
    };

    return findByCategory(this.navigationItems);
  }

  // 경로로 네비게이션 아이템 찾기
  getNavigationByPath(path: string): NavigationItem | null {
    const findByPath = (items: NavigationItem[]): NavigationItem | null => {
      for (const item of items) {
        if (item.path == path) return item;
        if (item.children) {
          const found = findByPath(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    return findByPath(this.navigationItems);
  }

  /**
   * Get best navigation item by path.
   *
   * Rules:
   * - First segment must match
   * - Last segment must match (within comparable range)
   * - Middle segments increase score when matching
   * - Highest score wins
   * - If score ties, longer path wins
   */
  getBestNavigationByPath(inputPath: string): NavigationItem | null {
    const normalize = (path: string): string[] =>
      path.split('/').filter(Boolean);

    const inputParts = normalize(inputPath);

    let bestMatch: NavigationItem | null = null;
    let bestScore = -1;
    let bestLength = -1;

    const findByPath = (items: NavigationItem[]): void => {
      items.forEach((item) => {
        const navParts = normalize(item.path ?? '');
        const minLength = Math.min(navParts.length, inputParts.length);

        if (minLength >= 2) {
          // First segment must match
          if (
            navParts[0] === inputParts[0] &&
            navParts[minLength - 1] === inputParts[minLength - 1]
          ) {
            // Score middle segments
            let score = 0;
            for (let i = 1; i < minLength - 1; i++) {
              if (navParts[i] === inputParts[i]) {
                score++;
              }
            }

            if (
              score > bestScore ||
              (score === bestScore && navParts.length > bestLength)
            ) {
              bestMatch = item;
              bestScore = score;
              bestLength = navParts.length;
            }
          }
        }

        // Recursive check in children
        if (item.children) {
          findByPath(item.children);
        }
      });
    };

    findByPath(this.navigationItems);
    return bestMatch;
  }

  // 네비게이션 새로고침
  async refresh(): Promise<void> {
    this.initialized = false;
    this.navigationItems = [];
    this.flatItems.clear();
    await this.initialize();
  }

  // 네비게이션 플랫 리스트 조회 (내부 처리용)
  getFlatNavigationItems(): NavigationConfig[] {
    return Array.from(this.flatItems.values());
  }

  // 초기화 상태 확인
  isInitialized(): boolean {
    return this.initialized;
  }

  // 로딩 상태 확인
  isLoading(): boolean {
    return this.loading;
  }
}

export const navigationManager = new NavigationManager();
export { NavigationManager };
