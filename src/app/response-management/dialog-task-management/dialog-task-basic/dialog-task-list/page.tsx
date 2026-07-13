// app/response-management/response-dialog-task-management/dialog-task-basic/dialog-task-list/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { Box } from '@mui/material';

import { COLORS } from '@/lib/theme';
import { CategoryTable } from '@/lib/types/category';
import { useCategoryStore } from '@/lib/store/categoryStore';
import MenuTreeUI from '@/components/CategoryMenuTreeUI';
import DialogTaskPageList from '@/app/response-management/dialog-task-management/dialog-task-basic/dialog-task-list/DialogTaskPageList';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// [인수인계 메모]
// - 역할: dialog task 목록 화면 렌더링.
// - 유의: 좌측은 category 메뉴 트리, 우측은 해당 category에 등록된 scenario 목록

// API 응답 데이터의 타입을 정의합니다.
interface ApiResponse {
  total: number;
  categories: Omit<CategoryTable, 'no'>[]; // 'no'는 클라이언트에서 추가
}

export default function DialogTaskList() {
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const [rows, setRows] = useState<CategoryTable[]>([]);
  const [_total, setTotal] = useState<number>(0);

  // 데이터를 관리할 state들을 선언합니다.
  const { categoryData, setCategoryData, isLoading, setLoading, treeData } =
    useCategoryStore();

  useEffect(() => {
    onSearch();
  }, []);

  useEffect(() => {
    setRows(categoryData);
  }, [categoryData]);

  const onSearch = async () => {
    setLoading(true);
    try {
      const res: ApiResponse = await apiClient.get(
        `/categories?div=I&name=&skip=0&limit=10`,
      );
      const formattedRows: CategoryTable[] = res.categories.map(
        (category, index) => ({
          ...category,
          no: index + 1,
        }),
      );
      setCategoryData(formattedRows);
      setTotal(res.total);
    } catch (error) {
      showSnackbar('error', `Failed to fetch categories: ${error}`);
      console.error('Failed to fetch categories:', error);
      // 에러 처리 (예: 에러 메시지 표시)
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      flex={1}
      sx={{ minHeight: 0 }}
      height={'100%'}
      display={'flex'}
      flexDirection={'column'}
      gap={1.5}
    >
      <Box
        border={1}
        flexGrow={1}
        height={0}
        minHeight={0}
        borderRadius={2}
        borderColor={COLORS.blueGrey[100]}
        display={'flex'}
        overflow={'hidden'}
      >
        {/* category tree */}
        <MenuTreeUI categoryType="I" categories={rows} />

        {/* grid 영역 */}
        <DialogTaskPageList />
      </Box>
    </Box>
  );
}
