// @/components/modal/CategorySelectionModal.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  Button,
  Box,
  Typography,
  Stack,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import HubIcon from '@mui/icons-material/Hub';

import MenuTree from '@/components/CategoryMenuTree';
import { useCategoryStore } from '@/lib/store/categoryStore';
import { CategoryMenuTreeItem, CategoryType } from '@/lib/types/category';

interface CategorySelectionModalProps {
  categoryType: CategoryType;
  open: boolean;
  onClose: () => void;
  onSelect: (category: CategoryMenuTreeItem) => void;
}

// 재귀적으로 트리를 필터링하는 함수
const filterTree = (
  nodes: CategoryMenuTreeItem[],
  searchTerm: string,
): CategoryMenuTreeItem[] => {
  if (!searchTerm) return nodes;

  return nodes.reduce<CategoryMenuTreeItem[]>((acc, node) => {
    const children = filterTree(node.children || [], searchTerm);
    if (
      node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      children.length > 0
    ) {
      acc.push({ ...node, children });
    }
    return acc;
  }, []);
};

export default function CategorySelectionModal({
  categoryType,
  open,
  onClose,
  onSelect,
}: CategorySelectionModalProps) {
  // 스토어에서 데이터 가져오기
  const { treeData, fetchCategories, refreshCategoryData } = useCategoryStore();

  // 모달 내부 상태
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryMenuTreeItem | null>(null);

  // 컴포넌트 마운트 시 카테고리 데이터 불러오기
  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoryData = (await refreshCategoryData(categoryType)) ?? 0;
        if (categoryData.length > 0) {
          console.log(
            `성공: ${categoryData.length}개의 카테고리를 가져왔습니다.`,
          );
          // 카테고리 데이터 재 패치.
          fetchCategories();
        } else {
          console.log('가져온 카테고리가 없습니다.');
        }
      } catch (error) {
        console.error('카테고리 데이터를 가져오는 중 오류 발생:', error);
      }
    };
    if (treeData.length === 0) {
      fetchData();
    }
  }, [treeData]);

  // 검색어에 따라 필터링된 트리 데이터
  const filteredTreeData = useMemo(
    () => filterTree(treeData, searchTerm),
    [treeData, searchTerm],
  );

  // Add 버튼 클릭 핸들러
  const handleAddClick = () => {
    if (selectedCategory) {
      onSelect(selectedCategory);
      onClose(); // 선택 후 모달 닫기
    }
  };

  // 모달이 닫힐 때 내부 상태 초기화
  const handleClose = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <HubIcon color="primary" />
            <Typography variant="h6">Select Category</Typography>
          </Stack>
          <IconButton aria-label="close" onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 2 }}
        />
        <Box
          border={1}
          borderColor="grey.300"
          borderRadius={1}
          height={300}
          overflow="auto"
        >
          <MenuTree
            items={filteredTreeData}
            selectedId={selectedCategory?.id.toString()}
            onSelect={(_, item) => setSelectedCategory(item)}
            isSubMenuFlag={false}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleAddClick}
          variant="contained"
          disabled={!selectedCategory}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
