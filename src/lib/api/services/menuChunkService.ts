import apiClient from '../apiClient';
import { ChunkMenu, MenuBatchRequest } from '../../types/chunkMenu';

const API_PREFIX_MENU = '/chunk-menu';
const API_PREFIX_PROGRAMS = '/programs';

// 개발 환경에서 모의 API 사용 여부
const USE_MOCK_API = false;

// 메뉴 목록 조회 함수
export const getMenus = async (params?: any): Promise<any> => {
  try {
    if (USE_MOCK_API) {
      return getMenusAPI(params);
    }

    // URL 쿼리 매개변수 생성
    const queryParams = new URLSearchParams();
    for (const key in params) {
      if (params[key] !== undefined && params[key] !== null) {
        queryParams.append(key, params[key].toString());
      }
    }

    // API 호출 URL 로깅
    const url = `${API_PREFIX_MENU}?${queryParams.toString()}`;

    return apiClient.get(url);
  } catch (error) {
    console.error('메뉴 서비스 오류:', error);
    throw error;
  }
};

// 메뉴 일괄 저장/수정/삭제 함수
export const batchUpdateMenus = async (
  data: MenuBatchRequest,
): Promise<any> => {
  try {
    if (USE_MOCK_API) {
      return batchUpdateMenusAPI(data);
    }

    return apiClient.post(`${API_PREFIX_MENU}/batch`, data);
  } catch (error) {
    console.error('메뉴 일괄 업데이트 오류:', error);
    throw error;
  }
};

// 프로그램 검색 함수 (메뉴에 연결할 프로그램 검색)
export const searchPrograms = async (params: any): Promise<any> => {
  try {
    if (USE_MOCK_API) {
      return searchProgramsAPI(params);
    }

    // URL 쿼리 매개변수 생성
    const queryParams = new URLSearchParams();
    for (const key in params) {
      if (params[key] !== undefined && params[key] !== null) {
        queryParams.append(key, params[key].toString());
      }
    }

    // API 호출 URL 로깅
    const url = `${API_PREFIX_PROGRAMS}?${queryParams.toString()}`;
    console.log('프로그램 검색 API 요청 URL:', url);

    return apiClient.get(url);
  } catch (error) {
    console.error('프로그램 검색 오류:', error);
    throw error;
  }
};

// 메뉴 데이터를 계층 구조로 변환하는 유틸리티 함수
export const buildMenuTree = (menus: ChunkMenu[]): ChunkMenu[] => {
  // 메뉴 ID를 키로 하는 맵 생성
  const menuMap: { [key: string]: ChunkMenu } = {};
  menus.forEach((menu) => {
    // 기본값 설정
    menu.children = [];
    menu.level = 0;
    menu.expanded = true;
    menuMap[menu.hiera_id] = menu;
  });

  // 최상위 메뉴 목록
  const rootMenus: ChunkMenu[] = [];

  // 계층 구조 구성
  menus.forEach((menu) => {
    if (menu.par_hiera_id === null) {
      // 최상위 메뉴인 경우
      rootMenus.push(menu);
    } else {
      // 하위 메뉴인 경우, 부모 메뉴의 children 배열에 추가
      const parentMenu = menuMap[menu.par_hiera_id.toString()];
      if (parentMenu) {
        menu.level = (parentMenu.level || 0) + 1;
        parentMenu.children?.push(menu);
      } else {
        // 부모 메뉴가 없는 경우 최상위 메뉴로 처리
        rootMenus.push(menu);
      }
    }
  });

  // 각 레벨에서 sequence 기준으로 정렬
  const sortMenus = (menuList: ChunkMenu[]) => {
    menuList.sort((a, b) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr);
    menuList.forEach((menu) => {
      if (menu.children && menu.children.length > 0) {
        sortMenus(menu.children);
      }
    });
  };

  sortMenus(rootMenus);
  return rootMenus;
};

// 계층 구조 메뉴 트리를 플랫한 배열로 변환하는 함수
export const flattenMenuTree = (menuTree: ChunkMenu[]): ChunkMenu[] => {
  const result: ChunkMenu[] = [];

  const flatten = (
    menus: ChunkMenu[],
    parentId: string | null = null,
    level = 0,
  ) => {
    menus.forEach((menu) => {
      const flatMenu = { ...menu, level, parentId };
      result.push(flatMenu);

      if (menu.children && menu.children.length > 0) {
        flatten(menu.children, menu.hiera_id, level + 1);
      }
    });
  };

  flatten(menuTree);
  return result;
};

// 메뉴 목록 조회 API 시뮬레이션
export const getMenusAPI = async (params: any = {}): Promise<any> => {
  console.log('메뉴 조회 API 호출:', params);
  try {
    const queryParams = new URLSearchParams(params).toString();
    return apiClient.get(`${API_PREFIX_MENU}/chunk?${queryParams}`);
  } catch (error) {
    console.error('메뉴 조회 API 오류:', error);
    throw error;
  }
};

// 메뉴 일괄 업데이트 API 시뮬레이션
export const batchUpdateMenusAPI = async (data: any) => {
  console.log('메뉴 일괄 업데이트 API 호출:', data);

  // API 응답 시뮬레이션
  return new Promise((resolve) => {
    setTimeout(() => {
      // 생성된 메뉴에 ID 부여
      const createdMenus = data.create.map(
        (menu: ChunkMenu, index: number) => ({
          ...menu,
          id: index + 1,
        }),
      );

      // 업데이트된 메뉴
      const updatedMenus = data.update.map((menu: ChunkMenu) => ({
        ...menu,
      }));

      // 실제 API 응답을 시뮬레이션
      resolve({
        created: createdMenus,
        updated: updatedMenus,
        deleted: data.delete_ids,
      });
    }, 500); // 500ms 지연으로 네트워크 지연 시뮬레이션
  });
};

// 프로그램 검색 API 시뮬레이션
export const searchProgramsAPI = async (params: any = {}): Promise<any> => {
  console.log('프로그램 검색 API 호출:', params);
  try {
    const queryParams = new URLSearchParams(params).toString();
    return apiClient.get(`${API_PREFIX_PROGRAMS}?${queryParams}`);
  } catch (error) {
    console.error('프로그램 검색 API 오류:', error);
    throw error;
  }
};
