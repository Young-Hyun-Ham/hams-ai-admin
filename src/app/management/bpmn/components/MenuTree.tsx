import { Fragment, useCallback, memo } from 'react';
import { List, ListItemButton, ListItemText, Box } from '@mui/material';

import type { ModuleMenuTreeItemProps } from '@/lib/types/bpmn';

import { COLORS } from '@/lib/theme';
import { compareObjectsByHierarchicalId } from '@/lib/utils/Utils';

type MenuTreeProps = {
  items: ModuleMenuTreeItemProps[];
  selectedId?: string;
  onSelect?: (id: string, item: ModuleMenuTreeItemProps) => void;
  ariaLabel?: string;
};

function getDepthStyles(level: number, isSelected: boolean) {
  switch (level) {
    case 0:
      return {
        paddingLeft: 2,
        bgcolor: isSelected ? COLORS.indigo[900] : 'white',
        '&.Mui-selected': {
          bgcolor: COLORS.indigo[900],
        },
        '&:hover': {
          bgcolor: isSelected ? COLORS.indigo[800] : COLORS.grey[100],
        },
        '&.Mui-selected:hover': {
          bgcolor: COLORS.indigo[800],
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
    default:
      // add so that deeper levels still have padding and hover
      return {
        paddingLeft: 2 + level * 2,
        '&.Mui-selected': {
          bgcolor: COLORS.blueGrey[200],
        },
        '&:hover': {
          bgcolor: COLORS.grey[300],
        },
        '&.Mui-selected:hover': {
          bgcolor: COLORS.grey[300],
        },
      } as const;
  }
}

function MenuTree({
  items = [],
  selectedId,
  onSelect,
  ariaLabel,
}: MenuTreeProps) {
  const handleSelect = useCallback(
    (item: ModuleMenuTreeItemProps) => {
      onSelect?.(item.id, item);
    },
    [onSelect],
  );

  const renderItems = (nodes: ModuleMenuTreeItemProps[], level: number) => {
    const sorted = [...nodes].sort(compareObjectsByHierarchicalId);
    return sorted.map((node) => {
      const hasChildren =
        Array.isArray(node.children) && node.children.length > 0;
      const isSelected = selectedId === node.id;
      const displayPrefix = `${node.index}.`;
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
            }}
          >
            <ListItemText
              primary={`${displayPrefix} ${node.label}`}
              sx={{
                '& .MuiListItemText-primary': primaryStyles,
              }}
            />
          </ListItemButton>
          {hasChildren && (
            <List disablePadding role="group">
              {renderItems(node.children, level + 1)}
            </List>
          )}
        </Fragment>
      );
    });
  };

  return (
    <Box role="tree" aria-label={ariaLabel} sx={{ width: '100%' }}>
      <List disablePadding>{renderItems(items, 0)}</List>
    </Box>
  );
}
export default memo(MenuTree);
