'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Material UI Imports
import {
  Box,
  Typography,
  IconButton,
  Chip,
  List,
  ListItemButton,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// Assets & Theme
import { COLORS } from '@/lib/theme';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';

/* ============================ Types ============================ */

export interface CategorySidebarProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
  loading?: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

interface CategoryCardProps {
  agent: string;
  isActive: boolean;
  index: number;
  onSelect: (agent: string) => void;
}

const SIDEBAR_WIDTH = 280;
const COLLAPSED_WIDTH = 60;

/* ============================ Internal Components ============================ */

/**
 * CategoryCard Component
 * Individual list item for a category with entrance animations and active states.
 */
const CategoryCard: React.FC<CategoryCardProps> = ({
  agent,
  isActive,
  index,
  onSelect,
}) => {
  return (
    <ListItemButton
      onClick={() => onSelect(agent)}
      sx={{
        px: 1.5,
        py: 1.2,
        height: '100%',
        borderRadius: '2px',
        borderLeft: isActive
          ? `3px solid ${COLORS.primary?.main || '#28234A'}`
          : '3px solid transparent',
        bgcolor: isActive ? 'rgba(94, 90, 219, 0.06)' : 'transparent',
        transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        cursor: 'pointer',
        gap: 1.5,
        alignItems: 'center',
        animation: `slideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 50}ms both`,
        '@keyframes slideIn': {
          '0%': { opacity: 0, transform: 'translateX(-12px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        '&:hover': {
          bgcolor: isActive ? 'rgba(94, 90, 219, 0.08)' : '#F5F6FA',
          transform: 'translateX(4px)',
        },
        '@media (prefers-reduced-motion: reduce)': {
          animation: 'none',
          '&:hover': { transform: 'none' },
        },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: '14px',
            fontWeight: 600,
            color: COLORS.text.primary,
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {agent}
        </Typography>
      </Box>

      {isActive && (
        <CheckCircleIcon
          sx={{
            fontSize: 18,
            color: COLORS.success.main,
            flexShrink: 0,
            animation: 'popIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '@keyframes popIn': {
              '0%': { opacity: 0, transform: 'scale(0.5)' },
              '100%': { opacity: 1, transform: 'scale(1)' },
            },
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none',
            },
          }}
        />
      )}
    </ListItemButton>
  );
};

/* ============================ Main Component ============================ */

/**
 * CategorySidebar Component
 * Collapsible sidebar that displays a list of categories with selection logic.
 */
const CategorySidebar: React.FC<CategorySidebarProps> = ({
  categories,
  selected,
  onSelect,
  isOpen,
  onToggle,
}) => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%',
        bgcolor: COLORS.background.default,
        border: `1px solid ${COLORS.blueGrey[100]}`,
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
        overflowX: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isOpen ? 'space-between' : 'center',
          p: 1,
          height: 48,
          borderBottom: `1px solid ${COLORS.blueGrey[100]}`,
          cursor: 'pointer',
          bgcolor: COLORS.background.default,
          '&:hover': { bgcolor: '#F9FAFB' },
          transition: 'background-color 0.15s ease',
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          gap={0.5}
          px={0.5}
          py={0.2}
          sx={{ ml: isOpen ? '-10px' : 0 }}
        >
          <IconButton
            aria-label={isOpen ? t('Collapse sidebar') : t('Expand sidebar')}
            onClick={onToggle}
          >
            {isOpen ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
          </IconButton>

          {isOpen && (
            <Box display="flex" alignItems="center" gap={1}>
              <Typography
                variant="subtitle1"
                color={COLORS.text.primary}
                fontWeight={700}
                sx={{
                  opacity: 1,
                  transition: 'opacity 0.2s',
                  display: 'block',
                  fontSize: '15px',
                }}
              >
                {t('Categories')}
              </Typography>
              <Chip
                label={categories.length}
                size="small"
                sx={{
                  height: 22,
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  bgcolor: COLORS.grey[200],
                  color: COLORS.text.secondary,
                }}
              />
            </Box>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          '&::-webkit-scrollbar': { width: '5px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: COLORS.grey[300],
            borderRadius: '20px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: COLORS.blueGrey[300],
          },
        }}
      >
        {isOpen && (
          <List disablePadding sx={{ py: 0.5 }}>
            {categories.map((agent, index) => (
              <CategoryCard
                key={`${agent}-${index}`}
                agent={agent}
                isActive={selected === agent}
                index={index}
                onSelect={onSelect}
              />
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
};

export default CategorySidebar;
