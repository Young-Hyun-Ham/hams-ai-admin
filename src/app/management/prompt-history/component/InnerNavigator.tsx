'use client';

import React, { useEffect, useState, useRef } from 'react';
import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Collapse,
  Divider,
  CircularProgress,
  Typography,
  IconButton,
} from '@mui/material';

// --- ICONS ---
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronRight from '@mui/icons-material/ChevronRight';
import KeyboardCommandKeyIcon from '@mui/icons-material/KeyboardCommandKey';
import { useTranslation } from 'react-i18next';

// --- ASSETS (Giữ nguyên import của bạn) ---
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import { COLORS } from '@/lib/constants/color';
import { usePromptHistoryStore } from '@/lib/store/promptHistoryStore';

// --- CONSTANTS ---
const SIDEBAR_WIDTH = 350;
const COLLAPSED_WIDTH = 60;

// --- TYPE DEFINITIONS ---
export interface MenuItem {
  id: string;
  code: string;
  title: string;
  level: number;
  path: string;
  children: MenuItem[];
  isOpen?: boolean;
}

// --- COMPONENT ITEM (SIDEBAR ITEM) ---
interface SidebarItemProps {
  item: MenuItem;
  activeId: string;
  parentCode?: string;
  isSidebarOpen: boolean;
  onMenuClick?: (item: MenuItem) => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  activeId,
  isSidebarOpen,
  onMenuClick,
}) => {
  const [open, setOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isSelected = activeId === item.id;
  const isRoot = item.level === 1;

  // Tự động mở menu cha nếu con đang active
  useEffect(() => {
    if (hasChildren && activeId) {
      const containsActive = (children: MenuItem[]): boolean => {
        return children.some(
          (child) =>
            child.id === activeId ||
            (child.children && containsActive(child.children)),
        );
      };

      if (containsActive(item.children)) {
        setOpen(true);
      }
    }
  }, [activeId, hasChildren, item.children]);

  const handleSelect = () => {
    onMenuClick?.(item);
  };

  const handleExpand = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setOpen(!open);
  };

  if (!isSidebarOpen) return null;
  const paddingLeft = isRoot ? 2 : item.level * 2 + 2;

  return (
    <>
      <ListItemButton
        onClick={handleSelect}
        sx={{
          pl: paddingLeft,
          py: 0.5,
          bgcolor: isSelected
            ? isRoot
              ? '#28234A'
              : '#BABCD1'
            : item.level > 1
              ? '#F5F6FA'
              : 'transparent',
          color: isSelected && isRoot ? '#FFFFFF' : '#1F2937',
          borderBottom: '1px solid #E5E7EB',
          borderLeft: isSidebarOpen ? '1px solid #E5E7EB' : 'none',
          borderRight: isSidebarOpen ? '1px solid #E5E7EB' : 'none',
          transition: 'all 0.2s',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          '&:hover': {
            bgcolor: isRoot ? (isSelected ? '#28234A' : '#F3F4F6') : '#E2E8F0',
          },
        }}
      >
        {/* {isRoot && (
          <ListItemIcon
            sx={{ minWidth: 32, color: isSelected ? '#FFFFFF' : '#4B5563' }}
          >
            <KeyboardCommandKeyIcon fontSize="small" />
          </ListItemIcon>
        )} */}

        {isSidebarOpen && (
          <ListItemText
            // primary={`${item.path}. ${item.title}`}
            primary={`${item.title}`}
            primaryTypographyProps={{
              fontSize: '14px',
              fontWeight: isRoot ? 700 : 400,
              noWrap: true,
            }}
          />
        )}

        {isSidebarOpen && hasChildren && (
          <Box
            onClick={(e) => {
              e.stopPropagation();
              handleExpand();
            }}
            sx={{
              p: 0.2,
              ml: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {open ? (
              <ExpandLess
                sx={{
                  fontSize: 20,
                  color:
                    isSelected && isRoot ? COLORS.common : COLORS.blueGrey[400],
                }}
              />
            ) : isRoot ? (
              <ExpandMore
                sx={{
                  fontSize: 20,
                  color:
                    isSelected && isRoot ? COLORS.common : COLORS.blueGrey[400],
                }}
              />
            ) : (
              <ChevronRight
                sx={{
                  fontSize: 20,
                  color: COLORS.blueGrey[100],
                }}
              />
            )}
          </Box>
        )}
      </ListItemButton>

      {hasChildren && (
        <Collapse in={open} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children.map((child) => (
              <SidebarItem
                key={child.id}
                item={child}
                activeId={activeId}
                parentCode={item.code}
                isSidebarOpen={isSidebarOpen}
                onMenuClick={onMenuClick}
              />
            ))}
          </List>
        </Collapse>
      )}
    </>
  );
};

// --- MAIN SIDEBAR ---

// Props mới cho Sidebar
type SidebarProps = {
  menu: MenuItem[];
  title?: string;
  onMenuClick?: (item: MenuItem) => void;
};

const Sidebar = ({ menu, title = 'Manual', onMenuClick }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [activeId, setActiveId] = useState<string>('MNU_0001');
  const { isLoading } = usePromptHistoryStore();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Handle click item (logic set activeId sẽ do Parent quản lý)
  const handleItemSelect = (item: MenuItem) => {
    if (onMenuClick) {
      setActiveId(item.id);
      onMenuClick(item);
    }
  };

  return (
    <Box
      ref={sidebarRef}
      sx={{
        width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%',
        bgcolor: COLORS.common,
        border: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 5px rgba(0,0,0,0.03)',
        overflowX: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
      }}
    >
      {/* --- HEADER / TOGGLE BUTTON --- */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isOpen ? 'space-between' : 'center',
          p: 1,
          height: 35,
          border: '1px solid #E5E7EB',
          cursor: 'pointer',
          bgcolor: COLORS.common,
          '&:hover': { bgcolor: '#F9FAFB' },
        }}
      >
        <Box
          display={'flex'}
          alignItems={'center'}
          gap={0.5}
          px={0.5}
          py={0.2}
          borderBottom={isOpen ? 0 : 1}
          borderColor={COLORS.blueGrey[100]}
          sx={{ ml: '-10px' }}
        >
          <IconButton
            aria-label={isOpen ? 'Expand Menu Tree' : 'Collapse Menu Tree'}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
          </IconButton>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            color={COLORS.text.primary}
            sx={{
              opacity: isOpen ? 1 : 0,
              transition: 'opacity 0.2s',
              display: isOpen ? 'block' : 'none',
            }}
          >
            {title}
          </Typography>
        </Box>
      </Box>

      {/* --- CONTENT LIST --- */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          // width: SIDEBAR_WIDTH,
          // scrollbarGutter: 'stable',
          // '&::-webkit-scrollbar': { width: '6px' },
          // '&::-webkit-scrollbar-track': { background: 'transparent' },
          // '&::-webkit-scrollbar-thumb': {
          //   backgroundColor: '#CFD8DC',
          //   borderRadius: '20px',
          // },
          '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#90A4AE' },
        }}
      >
        {isOpen ? (
          <Box sx={{ py: 0 }}>
            {isLoading ? (
              <Box display="flex" justifyContent="center" mt={4}>
                <CircularProgress size={24} />
              </Box>
            ) : !menu || menu.length === 0 ? (
              <Box p={2} textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  {t('No menu items')}
                </Typography>
              </Box>
            ) : (
              <List component="nav" disablePadding>
                {menu.map((item) => (
                  <React.Fragment key={item.id}>
                    <SidebarItem
                      item={item}
                      activeId={activeId}
                      isSidebarOpen={isOpen}
                      onMenuClick={handleItemSelect}
                    />
                    <Divider sx={{ opacity: 0.5 }} />
                  </React.Fragment>
                ))}
              </List>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              py: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export default Sidebar;
