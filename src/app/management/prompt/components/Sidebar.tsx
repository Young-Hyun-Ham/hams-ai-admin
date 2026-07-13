'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Collapse,
  Divider,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';

import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import KeyboardCommandKeyIcon from '@mui/icons-material/KeyboardCommandKey';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import { COLORS } from '@/lib/constants/color';

const SIDEBAR_WIDTH = 280;
const COLLAPSED_WIDTH = 60;

export interface MenuItem {
  id: string;
  type?: 'section' | 'group' | 'item';
  label: string;
  parentId?: string;
  defaultYn?: string;
  icon?: string;
  children?: MenuItem[];
  isDefaultExpanded?: boolean;
  isAPITemplate?: boolean;
}

// Helper: check if a node tree contains a given id
const containsId = (nodes: MenuItem[], targetId: string): boolean => {
  return nodes.some(
    (node) =>
      node.id === targetId ||
      (node.children && containsId(node.children, targetId)),
  );
};

interface SidebarItemProps {
  item: MenuItem;
  isActive: boolean;
  containsActiveChild: boolean;
  activeId: string;
  isSidebarOpen: boolean;
  onItemClick: (item: MenuItem) => void;
  level?: number;
}

const SidebarItem: React.FC<SidebarItemProps> = React.memo(
  ({
    item,
    isActive,
    containsActiveChild,
    activeId,
    isSidebarOpen,
    onItemClick,
    level = 1,
  }) => {
    const [open, setOpen] = useState(item.isDefaultExpanded || false);
    const [prevContainsActiveChild, setPrevContainsActiveChild] =
      useState(containsActiveChild);
    const hasChildren = item.children && item.children.length > 0;
    const isRoot = level === 1;

    // Auto-expand parent when it contains the active child
    if (containsActiveChild !== prevContainsActiveChild) {
      setPrevContainsActiveChild(containsActiveChild);
      if (hasChildren && containsActiveChild) {
        setOpen(true);
      }
    }

    const handleClick = useCallback(() => {
      if (hasChildren) {
        setOpen((prev) => !prev);
      }
      onItemClick(item);
    }, [onItemClick, item, hasChildren]);

    const handleToggle = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setOpen((prev) => !prev);
    }, []);

    if (!isSidebarOpen) return null;

    return (
      <>
        <ListItemButton
          onClick={handleClick}
          sx={{
            pl: isRoot ? 2 : level * 2 + 2,
            py: 0.5,
            bgcolor: isActive
              ? isRoot
                ? '#28234A'
                : '#BABCD1'
              : level > 1
                ? '#F5F6FA'
                : 'transparent',
            color: isActive && isRoot ? '#FFFFFF' : '#1F2937',
            borderBottom: '1px solid #E5E7EB',
            borderLeft: isSidebarOpen ? '1px solid #E5E7EB' : 'none',
            borderRight: isSidebarOpen ? '1px solid #E5E7EB' : 'none',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            '&:hover': {
              bgcolor: isRoot ? (isActive ? '#28234A' : '#F3F4F6') : '#E2E8F0',
            },
          }}
        >
          {isRoot && (
            <ListItemIcon
              sx={{ minWidth: 32, color: isActive ? '#FFFFFF' : '#4B5563' }}
            >
              <KeyboardCommandKeyIcon fontSize="small" />
            </ListItemIcon>
          )}

          <ListItemText
            primary={item.label}
            primaryTypographyProps={{
              fontSize: '14px',
              fontWeight: isRoot ? 700 : 400,
              noWrap: true,
            }}
          />

          {item.defaultYn === 'Y' && (
            <Chip
              label="DEFAULT"
              size="small"
              sx={{
                height: 20,
                fontSize: '10px',
                fontWeight: 700,
                borderRadius: '4px',
                bgcolor: '#DCFCE7',
                color: '#166534',
                mr: 1,
              }}
            />
          )}

          {hasChildren && (
            <Box
              onClick={handleToggle}
              sx={{
                p: 0.2,
                ml: 1,
                display: 'flex',
                cursor: 'pointer',
                color:
                  isActive && isRoot ? COLORS.common : COLORS.blueGrey[400],
              }}
            >
              {open ? (
                <ExpandLess sx={{ fontSize: 20 }} />
              ) : (
                <ExpandMore sx={{ fontSize: 20 }} />
              )}
            </Box>
          )}
        </ListItemButton>

        {hasChildren && (
          <Collapse in={open} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children!.map((child) => (
                <SidebarItem
                  key={child.id}
                  item={child}
                  isActive={activeId === child.id}
                  containsActiveChild={
                    !!child.children && containsId(child.children, activeId)
                  }
                  activeId={activeId}
                  isSidebarOpen={isSidebarOpen}
                  onItemClick={onItemClick}
                  level={level + 1}
                />
              ))}
            </List>
          </Collapse>
        )}
      </>
    );
  },
);

SidebarItem.displayName = 'SidebarItem';

// --- MAIN SIDEBAR COMPONENT ---
interface SidebarProps {
  data: MenuItem[];
  activeId?: string;
  title: string;
  onItemClick: (item: MenuItem) => void;
}

const Sidebar: React.FC<SidebarProps> = React.memo(
  ({ data, activeId = '', title, onItemClick }) => {
    const [isOpen, setIsOpen] = useState(true);

    const toggleOpen = useCallback(() => {
      setIsOpen((prev) => !prev);
    }, []);

    return (
      <Box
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
        {/* Header */}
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
            display="flex"
            alignItems="center"
            gap={0.5}
            px={0.5}
            py={0.2}
            borderBottom={isOpen ? 0 : 1}
            borderColor={COLORS.blueGrey[100]}
            sx={{
              ml: '-10px',
            }}
          >
            <IconButton onClick={toggleOpen}>
              {isOpen ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
            </IconButton>
            {isOpen && (
              <Typography
                variant="subtitle1"
                color={COLORS.text.primary}
                fontWeight={700}
                sx={{
                  opacity: 1,
                  transition: 'opacity 0.2s',
                  display: 'block',
                }}
              >
                {title}
              </Typography>
            )}
          </Box>
        </Box>

        {/* List */}
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {isOpen && (
            <List disablePadding>
              {data.length > 0 ? (
                data.map((node) => (
                  <React.Fragment key={node.id}>
                    <SidebarItem
                      item={node}
                      isActive={activeId === node.id}
                      containsActiveChild={
                        !!node.children && containsId(node.children, activeId)
                      }
                      activeId={activeId}
                      isSidebarOpen={isOpen}
                      onItemClick={onItemClick}
                    />
                    <Divider sx={{ opacity: 0.5 }} />
                  </React.Fragment>
                ))
              ) : (
                <Box p={2} textAlign="center">
                  <Typography variant="body2" color="text.secondary">
                    No menu items
                  </Typography>
                </Box>
              )}
            </List>
          )}
        </Box>
      </Box>
    );
  },
);

Sidebar.displayName = 'Sidebar';

export default Sidebar;
