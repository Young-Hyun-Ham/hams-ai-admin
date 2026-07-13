import {
  Fragment,
  useCallback,
  memo,
  useEffect,
  useState,
  useMemo,
  createContext,
  useContext,
} from 'react';
import {
  List,
  ListItemButton,
  ListItemText,
  Box,
  Collapse,
  IconButton,
} from '@mui/material';
import { ArrowDropUp, ArrowDropDown } from '@mui/icons-material';

import { COLORS } from '@/lib/theme';
import { ModuleChunkImageMenuTreeItemProps } from '@/lib/types/chunkImage';

type MenuTreeContextType = {
  selectedId?: string;
  activePath: Set<string>;
  onSelect: (item: ModuleChunkImageMenuTreeItemProps) => void;
  enableFolding: boolean;
  indentMenu: boolean;
};

const MenuTreeContext = createContext<MenuTreeContextType | null>(null);

type MenuTreeProps = {
  items: ModuleChunkImageMenuTreeItemProps[];
  selectedId?: string;
  onSelect?: (id: string, item: ModuleChunkImageMenuTreeItemProps) => void;
  ariaLabel?: string;
  enableFolding?: boolean;
  indentMenu?: boolean;
};

// --- Helper Functions ---

export function getInitialSelection(
  items: ModuleChunkImageMenuTreeItemProps[],
  stream?: string,
  module?: string,
): {
  selected: ModuleChunkImageMenuTreeItemProps | null;
  expandedIds: string[];
} {
  if (!items || items.length === 0) {
    return { selected: null, expandedIds: [] };
  }
  const first = [...items].sort((a, b) => a.index - b.index)[0];
  if (first.children && first.children.length > 0) {
    if (module && stream) {
      const selectedMenu = [...first.children].find(
        (menu) => menu.strm_cd == stream && menu.mod_cd == module,
      );
      if (selectedMenu) {
        return { selected: selectedMenu, expandedIds: [selectedMenu.id] };
      }
    }
    const firstChild = [...first.children].sort((a, b) => a.index - b.index)[0];
    return { selected: firstChild, expandedIds: [first.id] };
  }
  return { selected: first, expandedIds: [] };
}

const findDeepActive = (
  children: ModuleChunkImageMenuTreeItemProps[],
  program_id?: string,
): ModuleChunkImageMenuTreeItemProps | null => {
  for (const child of children) {
    if (child.pgm_id === program_id) {
      return child;
    }

    if (child.children && child.children.length > 0) {
      const foundInChild = findDeepActive(child.children, program_id);

      if (foundInChild) {
        return foundInChild;
      }
    }
  }

  return null;
};

export function getInitialSelectionByProgramId(
  items: ModuleChunkImageMenuTreeItemProps[],
  stream?: string,
  module?: string,
  program_id?: string,
): {
  selected: ModuleChunkImageMenuTreeItemProps | null;
  expandedIds: string[];
} {
  if (!items || items.length === 0) {
    return { selected: null, expandedIds: [] };
  }
  if (program_id) {
    const findChild = findDeepActive(items, program_id);
    if (findChild) {
      return {
        selected: findChild,
        expandedIds: [findChild.id],
      };
    }
  }

  return { selected: null, expandedIds: [] };
}

function getDepthStyles(
  level: number,
  isSelected: boolean,
  indentMenu: boolean,
) {
  const indentSize = indentMenu ? 1 : 1.5;
  const paddingLeft = 1 + level * indentSize;

  if (level === 0) {
    return {
      paddingLeft: paddingLeft,
      bgcolor: isSelected ? COLORS.indigo[900] : 'white',
      color: isSelected ? 'white' : 'text.primary',
      borderBottom: `1px solid ${COLORS.blueGrey[100]}`,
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
  }

  return {
    paddingLeft: paddingLeft,
    bgcolor: isSelected ? COLORS.blueGrey[100] : COLORS.grey[50],
    color: 'text.primary',
    borderBottom: `1px solid ${COLORS.blueGrey[50]}`,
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
}

// --- Components ---

function MenuTreeNode({
  node,
  level,
  parentPrefix,
}: {
  node: ModuleChunkImageMenuTreeItemProps;
  level: number;
  parentPrefix: string;
}) {
  const context = useContext(MenuTreeContext);
  const [open, setOpen] = useState(false);

  const activePath = context?.activePath;
  const isSelected = context?.selectedId === node.id;

  // Auto-expand if this node is in the active path
  useEffect(() => {
    if (activePath?.has(node.id) && !open) {
      setOpen(true);
    }
  }, [activePath, node.id]);

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen((prev) => !prev);
  }, []);

  // Memoize static styles
  const primaryStyles = useMemo(
    () => ({
      fontSize: 12,
      fontWeight: level === 0 ? 500 : 400,
      lineHeight: 1.5,
      color: 'inherit',
      transition: 'color 0.2s ease',
    }),
    [level],
  );

  const depthStyles = useMemo(
    () => getDepthStyles(level, isSelected, context?.indentMenu ?? false),
    [level, isSelected, context?.indentMenu],
  );

  if (!context) return null;

  const { onSelect, enableFolding } = context;
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const basePrefix = parentPrefix ? parentPrefix + '.' : '';
  const displayPrefix = `${basePrefix}${node.index}.`;

  const showFoldIcon = enableFolding && hasChildren;

  return (
    <Fragment>
      <ListItemButton
        role="treeitem"
        aria-level={level + 1}
        aria-current={isSelected ? 'true' : undefined}
        aria-expanded={showFoldIcon ? open : undefined}
        selected={isSelected}
        onClick={() => onSelect(node)}
        sx={{
          py: 0.75,
          gap: 0.5,
          minHeight: 36,
          alignItems: 'center',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          ...depthStyles,
        }}
      >
        {enableFolding && (
          <IconButton
            size="small"
            disabled={!hasChildren}
            onClick={handleToggle}
            sx={{
              p: 0.25,
              width: 24,
              height: 24,
              color: 'inherit',
              transition: 'transform 0.2s ease, background-color 0.2s ease',
              '&:hover': {
                bgcolor:
                  level === 0 && isSelected
                    ? 'rgba(255, 255, 255, 0.1)'
                    : COLORS.action.hover,
              },
              '&.Mui-disabled': {
                opacity: 0,
              },
            }}
            aria-label={hasChildren ? (open ? '접기' : '펴기') : undefined}
          >
            {hasChildren && (
              <>
                {open ? (
                  <ArrowDropUp fontSize="small" />
                ) : (
                  <ArrowDropDown fontSize="small" />
                )}
              </>
            )}
          </IconButton>
        )}
        <ListItemText
          primary={`${displayPrefix} ${node.label}`}
          sx={{
            margin: 0,
            '& .MuiListItemText-primary': primaryStyles,
          }}
        />
      </ListItemButton>
      {hasChildren && (
        <Collapse in={!enableFolding || open} timeout="auto" unmountOnExit>
          <List disablePadding role="group">
            {node.children.map((child) => (
              <MemoizedMenuTreeNode
                key={child.id}
                node={child}
                level={level + 1}
                parentPrefix={`${basePrefix}${node.index}`}
              />
            ))}
          </List>
        </Collapse>
      )}
    </Fragment>
  );
}

const MemoizedMenuTreeNode = memo(MenuTreeNode, (prev, next) => {
  // We only care if the node identity changes.
  // Selection and Path updates are handled by Context.
  return (
    prev.node === next.node &&
    prev.level === next.level &&
    prev.parentPrefix === next.parentPrefix
  );
});

function sortTree(
  items: ModuleChunkImageMenuTreeItemProps[],
): ModuleChunkImageMenuTreeItemProps[] {
  if (!items) return [];
  return [...items]
    .sort((a, b) => a.index - b.index)
    .map((item) => ({
      ...item,
      children: item.children ? sortTree(item.children) : [],
    }));
}

function buildActivePath(
  items: ModuleChunkImageMenuTreeItemProps[],
  targetId: string,
  path: Set<string> = new Set(),
): boolean {
  for (const item of items) {
    if (item.id === targetId) {
      path.add(item.id);
      return true;
    }
    if (item.children?.length) {
      if (buildActivePath(item.children, targetId, path)) {
        path.add(item.id);
        return true;
      }
    }
  }
  return false;
}

function MenuTree({
  items = [],
  selectedId,
  onSelect,
  ariaLabel,
  enableFolding = false,
  indentMenu = false,
}: MenuTreeProps) {
  const sortedItems = useMemo(() => sortTree(items), [items]);

  const activePath = useMemo(() => {
    const path = new Set<string>();
    if (selectedId) {
      buildActivePath(sortedItems, selectedId, path);
    }
    return path;
  }, [sortedItems, selectedId]);

  const handleSelect = useCallback(
    (item: ModuleChunkImageMenuTreeItemProps) => {
      onSelect?.(item.id, item);
    },
    [onSelect],
  );

  const contextValue = useMemo(
    () => ({
      selectedId,
      activePath,
      onSelect: handleSelect,
      enableFolding,
      indentMenu,
    }),
    [selectedId, activePath, handleSelect, enableFolding, indentMenu],
  );

  return (
    <MenuTreeContext.Provider value={contextValue}>
      <Box
        role="tree"
        aria-label={ariaLabel}
        sx={{
          width: '100%',
          '& .MuiCollapse-root': {
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        }}
      >
        <List disablePadding>
          {sortedItems.map((node) => (
            <MemoizedMenuTreeNode
              key={node.id}
              node={node}
              level={0}
              parentPrefix=""
            />
          ))}
        </List>
      </Box>
    </MenuTreeContext.Provider>
  );
}

export default memo(MenuTree);
