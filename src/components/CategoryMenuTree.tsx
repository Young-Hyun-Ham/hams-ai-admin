// @/components/CategoryMenuTree.tsx
'use client';

import { Fragment, useCallback, memo, useState } from 'react';
import {
  List,
  ListItemButton,
  ListItemText,
  Box,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';

import { COLORS } from '@/lib/theme';
import { CategoryMenuTreeItem, MenuSubLayerType } from '@/lib/types/category';

// [인수인계 메모]
// - 역할: 좌측 카테고리 메뉴 트리(섹션/하위 섹션) 렌더링.
// - 유의: 정렬은 index 기반, prefix는 "1.2." 형태로 계산해 표시.
// - 성능: 리스트 규모가 커질 경우 가상 스크롤 고려. 현재는 단순 리스트 렌더링.

type MenuTreeProps = {
  items: CategoryMenuTreeItem[];
  selectedId?: string;
  onSelect?: (id: string, item: CategoryMenuTreeItem) => void;
  onMenuItemClick?: (
    action: MenuSubLayerType,
    item: CategoryMenuTreeItem,
  ) => void;
  ariaLabel?: string;
  isSubMenuFlag: boolean;
};

function getDepthStyles(level: number, isSelected: boolean) {
  switch (level) {
    case 0:
      return {
        paddingLeft: 2,
        bgcolor: isSelected ? COLORS.indigo[600] : 'white',
        '&.Mui-selected': {
          bgcolor: COLORS.indigo[600],
        },
        '&:hover': {
          bgcolor: isSelected ? COLORS.indigo[200] : COLORS.grey[100],
        },
        '&.Mui-selected:hover': {
          bgcolor: COLORS.indigo[200],
        },
      } as const;
    case 1:
      return {
        paddingLeft: 4,
        bgcolor: isSelected ? COLORS.blueGrey[100] : COLORS.grey[100],
        '&.Mui-selected': {
          bgcolor: COLORS.blueGrey[100],
        },
        '&:hover': {
          bgcolor: COLORS.grey[200],
        },
        '&.Mui-selected:hover': {
          bgcolor: COLORS.grey[200],
        },
      } as const;
    case 2:
      return {
        paddingLeft: 8,
        bgcolor: isSelected ? COLORS.blueGrey[200] : COLORS.grey[200],
        '&.Mui-selected': {
          bgcolor: COLORS.blueGrey[200],
        },
        '&:hover': {
          bgcolor: COLORS.grey[400],
        },
        '&.Mui-selected:hover': {
          bgcolor: COLORS.grey[400],
        },
      } as const;
    default:
      return {} as const;
  }
}

function MenuTree({
  items = [],
  selectedId,
  onSelect,
  onMenuItemClick,
  ariaLabel,
  isSubMenuFlag,
}: MenuTreeProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNode, setSelectedNode] = useState<null | CategoryMenuTreeItem>(
    null,
  );

  const handleSelect = useCallback(
    (item: CategoryMenuTreeItem) => {
      onSelect?.(item.id, item);
    },
    [onSelect],
  );

  // 메뉴 열기 핸들러
  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    node: CategoryMenuTreeItem,
  ) => {
    event.stopPropagation(); // ListItemButton의 onClick 이벤트 전파 방지
    setAnchorEl(event.currentTarget);
    setSelectedNode(node);
  };

  // 메뉴 닫기 핸들러
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNode(null);
  };

  // 메뉴 아이템(Add, Rename, Delete) 클릭 핸들러
  const handleActionClick = (action: MenuSubLayerType) => {
    if (selectedNode) {
      // console.log(`Action: ${action}, Item:`, selectedNode);
      onMenuItemClick?.(action, selectedNode); // 외부로 이벤트 전달
    }
    handleMenuClose();
  };

  const renderItems = (
    nodes: CategoryMenuTreeItem[],
    level: number,
    parentPrefix: string,
  ) => {
    const sorted = [...nodes].sort((a, b) => a.index - b.index);
    return sorted.map((node) => {
      const hasChildren =
        Array.isArray(node.children) && node.children.length > 0;
      const isSelected = selectedId === node.id;
      const basePrefix = parentPrefix ? parentPrefix + '.' : '';
      const displayPrefix = `${basePrefix}${node.index + 1}.`;
      const primaryStyles = {
        fontSize: 12,
        fontWeight: level === 0 ? 500 : 400,
        lineHeight: 1.5,
        color: level === 0 && isSelected ? 'white' : 'text.primary',
      } as const;

      return (
        <Fragment key={node.id}>
          <ListItemButton
            role="treeitem"
            aria-level={level + 1}
            aria-current={isSelected ? 'true' : undefined}
            selected={isSelected}
            onClick={() => handleSelect(node)}
            sx={{
              pl: 1,
              py: 0.5,
              gap: 0.5,
              minHeight: 32,
              alignItems: 'center',
              borderBottom: 1,
              borderColor: COLORS.blueGrey[100],
              ...getDepthStyles(level, isSelected),
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <ListItemText
              primary={`${displayPrefix} ${node.label}`}
              sx={{
                '& .MuiListItemText-primary': primaryStyles,
              }}
            />
            {/* '...' 아이콘 버튼 추가 */}
            {isSubMenuFlag && (
              <IconButton
                size="small"
                onClick={(event) => handleMenuOpen(event, node)}
                sx={{
                  color: level === 0 && isSelected ? 'white' : 'text.secondary',
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            )}
          </ListItemButton>
          {hasChildren && (
            <List disablePadding role="group">
              {renderItems(
                node.children,
                level + 1,
                `${basePrefix}${node.index + 1}`,
              )}
            </List>
          )}
        </Fragment>
      );
    });
  };

  return (
    <Box role="tree" aria-label={ariaLabel} sx={{ width: '100%' }}>
      <List disablePadding>{renderItems(items, 0, '')}</List>
      {/* 메뉴 팝업 컴포넌트 렌더링 */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
        // 메뉴 스타일링 (필요 시)
        slotProps={{
          paper: {
            elevation: 1,
            sx: {
              overflow: 'visible',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14, // 오른쪽에서 14px 떨어진 위치
                width: 10, // 삼각형 너비
                height: 10, // 삼각형 높이
                bgcolor: 'background.paper', // 메뉴 배경색과 동일하게
                transform: 'translateY(-50%) rotate(45deg)', // 위로 50% 올리고 45도 회전하여 삼각형 모양
                zIndex: 0,
              },
            },
          },
          list: {
            'aria-labelledby': 'basic-button',
          },
        }}
      >
        <MenuItem onClick={() => handleActionClick('Add')}>Add</MenuItem>
        <MenuItem onClick={() => handleActionClick('Rename')}>Rename</MenuItem>
        <MenuItem onClick={() => handleActionClick('Delete')}>Delete</MenuItem>
      </Menu>
    </Box>
  );
}
export default memo(MenuTree);
