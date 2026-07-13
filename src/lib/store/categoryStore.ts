// @/lib/store/categoryStore.ts

import { create } from 'zustand';

import {
  CategoryMenuTreeItem,
  CategoryTable,
  CategoryType,
} from '@/lib/types/category';
import { buildMenuTree } from '@/lib/utils/categoryUtil';

type CategoryState = {
  selectedCategoryId: string | null;
  selectedRow: CategoryTable | null;
  isLoading: boolean;
  isFetching: boolean;
  setLoading: (loading: boolean) => void;
  setSelectedCategoryId: (id: string) => void;

  categoryData: CategoryTable[];
  setCategoryData: (data: CategoryTable[]) => void;
  refreshCategoryData: (
    categoryType: CategoryType,
    host?: string,
  ) => Promise<CategoryTable[]>;
  treeData: CategoryMenuTreeItem[];
  setTreeData: (treeData: CategoryMenuTreeItem[]) => void;
  fetchCategories: () => Promise<boolean>;
};

let fetchingPromise: Promise<CategoryTable[]> | null = null;

export const useCategoryStore = create<CategoryState>((set, get) => ({
  selectedCategoryId: null,
  selectedRow: null,
  isLoading: false,
  isFetching: false,
  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setSelectedCategoryId: (id) =>
    set({
      selectedCategoryId: id,
    }),

  categoryData: [],
  setCategoryData: (data) =>
    set({
      categoryData: data,
    }),

  refreshCategoryData: async (
    categoryType,
    host?,
  ): Promise<CategoryTable[]> => {
    // 데이터가 이미 있으면 즉시 데이터를 Promise로 감싸서 반환
    const existingData = get().categoryData;
    if (existingData.length > 0) {
      return Promise.resolve(existingData);
    }

    // 현재 진행 중인 요청이 있으면, 그 요청의 Promise를 그대로 반환 (새 요청 안 보냄)
    if (fetchingPromise) {
      return fetchingPromise;
    }

    fetchingPromise = (async () => {
      try {
        const response = await fetch(
          `/categories?div=${categoryType}&name=&skip=0&limit=10`,
        );
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        const categories: CategoryTable[] = data.categories;

        set({ categoryData: categories });
        await get().fetchCategories(); // treeData도 생성

        return categories; // 데이터 자체를 반환!
      } catch (e) {
        console.log('refresh failed', e);
        return []; // 실패 시 빈 배열 반환
      } finally {
        // 요청이 끝나면 Promise 참조를 제거하여 다음 요청이 가능하도록 함
        fetchingPromise = null;
      }
    })();

    return fetchingPromise;
  },

  treeData: [],
  setTreeData: (treeData) => {
    set({ treeData: treeData });
  },
  fetchCategories: async () => {
    try {
      // TODO: 여기에 실제 API를 호출하여 카테고리 목록을 가져온 후
      // buildTree를 사용해 트리 구조로 변환하고 상태를 업데이트하는 로직을 구현합니다.
      // const flatList = await api.fetchCategories();
      // const tree = buildTree(get().categoryData);
      // set({ treeData: tree });
      const tree = buildMenuTree(get().categoryData);

      set({ treeData: tree });
      return true;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return false;
    }
  },
}));
