// @/components/CategoryMenuTreeUI.tsx
'use client';

import { Box, IconButton, Typography } from '@mui/material';
import { memo, useEffect, useMemo, useState } from 'react';

import { COLORS } from '@/lib/theme';
import {
  CategoryMenuTreeItem,
  CategoryTable,
  CategoryType,
  MenuSubLayerType,
} from '@/lib/types/category';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import { useCategoryStore } from '@/lib/store/categoryStore';
import { buildMenuTree, getInitialSelection } from '@/lib/utils/categoryUtil';
import CategoryModal from '@/components/modal/CategoryModal';
import MenuTree from '@/components/CategoryMenuTree';
import useAlert from '@/lib/hooks/useAlert';

// [인수인계 메모]
// - 역할: 좌측 카테고리 메뉴 트리 렌더링.

// 화면에만 필요한 타입 정의
interface MenuTreeUIProps {
  categoryType: CategoryType;
  categories: CategoryTable[];
}

// 모달 상태를 관리할 객체의 타입 정의
interface ModalState {
  open: boolean;
  mode: MenuSubLayerType;
  category: CategoryMenuTreeItem | null;
}

function MenuTreeUI({ categoryType, categories }: MenuTreeUIProps) {
  const { showSnackbar } = useAlert();

  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const { treeData, setTreeData, fetchCategories, refreshCategoryData } =
    useCategoryStore();

  const { selected: initialSelectedItem } = useMemo(
    () => getInitialSelection(buildMenuTree(categories)),
    [categories],
  );
  const [selectedTreeItem, setSelectedTreeItem] =
    useState<CategoryMenuTreeItem | null>(initialSelectedItem);
  const setSelectedCategoryId = useCategoryStore(
    (s) => s.setSelectedCategoryId,
  );

  useEffect(() => {
    setTreeData(buildMenuTree(categories));
  }, [categories]);

  // 모달 상태를 관리할 state 추가
  const [modalState, setModalState] = useState<ModalState>({
    open: false,
    mode: 'Add',
    category: null,
  });

  // 메뉴 클릭 시 API를 바로 호출하는 대신 모달을 열도록 수정
  const handleMenuClick = async (
    action: MenuSubLayerType,
    item: CategoryMenuTreeItem,
  ) => {
    if (action === 'Add' || action === 'Rename') {
      setModalState({
        open: true,
        mode: action,
        category: item,
      });
    } else if (action === 'Delete') {
      // Delete 로직 (예: 확인 팝업 후 API 호출)
      const url = `/api/v1/categories/${item.id}`;
      try {
        const response = await fetch(url.trim(), {
          method: 'DELETE', // 또는 'PATCH'
          headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
          showSnackbar('error', `Failed to rename category`);
          throw new Error('Failed to rename category');
        }

        refreshCategoryData(categoryType); // categories 재 랜더링
      } catch (error) {
        showSnackbar('error', `Error deleteing category: ${error}`);
        console.error('Error deleteing category:', error);
      }
    }
  };

  // 모달을 닫는 함수
  const handleCloseModal = () => {
    setModalState({ ...modalState, open: false });
  };

  // 5. 모달에서 Submit 버튼 클릭 시 실행될 함수 (API 호출 로직)
  const handleModalSubmit = async (name: string) => {
    if (!modalState.category) return;
    const { mode, category } = modalState;

    if (mode === 'Add') {
      const url = `/api/v1/categories`;

      const item = categories.find((data) => data.id === category.id);
      const payload = {
        // 실제 API 명세에 맞게 payload 구성
        parent_id: item?.id,
        name: name,
        depth: (item?.depth ?? 0) + 1,
        div: item?.div,
      };
      payload.depth = payload.depth >= 3 ? 3 : payload.depth;
      payload.parent_id =
        payload.depth >= 3 ? item?.parent_id : payload.parent_id;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          showSnackbar('error', `Failed to rename category`);
          throw new Error('Failed to create category');
        }

        // console.log('Successfully created category');
      } catch (error) {
        showSnackbar('error', `Error creating category: ${error}`);
        console.error('Error creating category:', error);
      }
    } else if (mode === 'Rename') {
      const url = `/api/v1/categories/${category.id}`; // 예시 URL
      const payload = { name: name };
      try {
        const response = await fetch(url, {
          method: 'PUT', // 또는 'PATCH'
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          showSnackbar('error', `Failed to rename category`);
          throw new Error('Failed to rename category');
        }

        // console.log('Successfully renamed category');
      } catch (error) {
        showSnackbar('error', `Error renaming category: ${error}`);
        console.error('Error renaming category:', error);
      }
    }

    refreshCategoryData(categoryType); // categories 재 랜더링
    handleCloseModal(); // 모달 닫기
    // 데이터 재조회 로직 필요 (예: Zustand store에 fetch 함수를 만들어 호출)
  };

  // 카테고리 선택 시
  function fnSelected(id: string, item: CategoryMenuTreeItem) {
    // console.log("[fnSelected]=== id >", id)
    // console.log("[fnSelected]=== item >", item)
    setSelectedCategoryId(id);
  }

  return (
    <Box
      aria-label="Category Menu Tree"
      aria-expanded={!isMenuCollapsed}
      borderRight={1}
      borderColor={COLORS.blueGrey[100]}
      width={isMenuCollapsed ? '46px' : '264px'}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        minHeight: 0,
        transition: 'width 240ms ease-in-out',
        willChange: 'width',
      }}
    >
      <Box
        display={'flex'}
        alignItems={'center'}
        gap={0.5}
        px={0.5}
        py={1}
        borderBottom={isMenuCollapsed ? 0 : 1}
        borderColor={COLORS.blueGrey[100]}
      >
        <IconButton
          aria-label={
            isMenuCollapsed
              ? 'Expand Category Menu Tree'
              : 'Collapse Category Menu Tree'
          }
          onClick={() => setIsMenuCollapsed((prev) => !prev)}
        >
          {isMenuCollapsed ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
        </IconButton>
        <Typography
          fontSize={14}
          fontWeight={500}
          color="text.primary"
          sx={{
            transition: 'opacity 200ms ease, transform 200ms ease',
            opacity: isMenuCollapsed ? 0 : 1,
            transform: isMenuCollapsed ? 'translateX(-4px)' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          Category
        </Typography>
      </Box>
      <Box
        sx={{
          flex: 1,
          width: '264px',
          minWidth: '264px',
          overflowY: 'auto',
          overflowX: 'hidden',
          transition: 'opacity 200ms ease, transform 200ms ease',
          willChange: 'transform, opacity',
          opacity: isMenuCollapsed ? 0 : 1,
          transform: isMenuCollapsed ? 'translateX(-218px)' : 'none',
          pointerEvents: isMenuCollapsed ? 'none' : 'auto',
        }}
        aria-hidden={isMenuCollapsed}
      >
        <MenuTree
          items={treeData}
          ariaLabel="Category Menu Tree"
          selectedId={selectedTreeItem?.id}
          onSelect={fnSelected}
          onMenuItemClick={handleMenuClick} //{categoryUpsertAndDelete}
          isSubMenuFlag={true}
        />
      </Box>
      {/* modal popup */}
      <CategoryModal
        open={modalState.open}
        mode={modalState.mode}
        initialValue={
          modalState.mode === 'Rename' ? modalState.category?.label : ''
        }
        onClose={handleCloseModal}
        onSubmit={handleModalSubmit}
      />
    </Box>
  );
}

export default memo(MenuTreeUI);
