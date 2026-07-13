'use client';

import React, { useState, useRef } from 'react';
import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  IconButton,
  Divider,
} from '@mui/material';

// --- ICONS ---
import KeyboardCommandKeyIcon from '@mui/icons-material/KeyboardCommandKey';

import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import { COLORS } from '@/lib/constants/color';

// --- CONSTANTS ---
const SIDEBAR_WIDTH = 350;
const COLLAPSED_WIDTH = 60;

// --- TYPE DEFINITIONS ---
interface MenuItem {
  id: string;
  code: string;
  title: string;
}

// --- STATIC DATA ---
const PERSONAL_ITEM: MenuItem = {
  id: 'MNU_0001',
  code: 'PERSONAL',
  title: 'Personal',
};

const STATIC_MENU: MenuItem[] = [PERSONAL_ITEM];

// --- COMPONENT ITEM ---
interface SidebarItemProps {
  item: MenuItem;
  isActive: boolean;
  isSidebarOpen: boolean;
  onMenuClick?: (code: string, id: string) => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isActive,
  isSidebarOpen,
  onMenuClick,
}) => {
  if (!isSidebarOpen) return null;

  return (
    <>
      <ListItemButton
        onClick={() => onMenuClick?.(item.code, item.id)}
        sx={{
          pl: 2,
          py: 0.5,

          // --- HIGHLIGHT LOGIC HERE ---
          // If active, background is purple. If not, transparent.
          bgcolor: isActive ? '#28234A' : 'transparent',

          // If active, text is white. If not, dark grey.
          color: isActive ? '#FFFFFF' : '#1F2937',

          borderBottom: '1px solid #E5E7EB',
          transition: 'all 0.2s',

          // --- HOVER LOGIC ---
          '&:hover': {
            //Keep purple if active, otherwise light grey
            bgcolor: isActive ? '#28234A' : '#E2E8F0',
          },

          // --- ICON COLOR ---
          '& .MuiListItemIcon-root': {
            //Icon turns white when active
            color: isActive ? '#FFFFFF' : '#4B5563',
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
          <KeyboardCommandKeyIcon fontSize="small" />
        </ListItemIcon>

        <ListItemText
          primary={item.title}
          primaryTypographyProps={{
            fontSize: '14px',
            //Bold text when selected
            fontWeight: isActive ? 700 : 500,
            noWrap: true,
          }}
        />
      </ListItemButton>
      <Divider sx={{ opacity: 0.5 }} />
    </>
  );
};

// --- MAIN SIDEBAR ---
type SidebarProps = {
  onMenuClick?: (code: string) => void;
  title?: string;
};

const Sidebar = ({ onMenuClick, title = 'Prompt' }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [activeId, setActiveId] = useState<string>('');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleItemSelect = (code: string, itemId: string) => {
    setActiveId(itemId);
    if (onMenuClick) onMenuClick(code);
  };

  return (
    <Box
      ref={sidebarRef}
      sx={{
        width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%',
        bgcolor: COLORS.common,
        borderRight: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 5px rgba(0,0,0,0.03)',
        overflowX: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
      }}
    >
      {/* --- HEADER --- */}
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
          sx={{
            ml: '-10px',
          }}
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
          width: SIDEBAR_WIDTH,
          scrollbarGutter: 'stable',
          '&::-webkit-scrollbar': { width: '0px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#CFD8DC',
            borderRadius: '20px',
          },
          '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#90A4AE' },
        }}
      >
        {isOpen ? (
          <Box sx={{ py: 0 }}>
            <List component="nav" disablePadding>
              {STATIC_MENU.map((item) => (
                <SidebarItem
                  key={item.id}
                  item={item}
                  // Logic active: match activeId OR default to personal if activeId is empty
                  isActive={activeId === item.id}
                  isSidebarOpen={isOpen}
                  onMenuClick={handleItemSelect}
                />
              ))}
            </List>
          </Box>
        ) : (
          <Box sx={{ py: 2 }}></Box>
        )}
      </Box>
    </Box>
  );
};

export default Sidebar;
