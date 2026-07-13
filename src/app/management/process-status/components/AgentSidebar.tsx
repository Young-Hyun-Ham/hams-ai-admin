'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  List,
  ListItemButton,
  Typography,
  IconButton,
  InputBase,
  Chip,
  Button,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SyncIcon from '@mui/icons-material/Sync';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import { COLORS } from '@/lib/constants/color';
import { AgentCardProps, AgentItem } from '@/lib/types/chatPrgrSts';
import { useTranslation } from 'react-i18next';

const SIDEBAR_WIDTH = 320;
const COLLAPSED_WIDTH = 60;

const AgentCard: React.FC<AgentCardProps> = ({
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
        borderRadius: '2px',
        borderLeft: isActive ? '3px solid #28234A' : '3px solid transparent',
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
      {/* Icon Box */}
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '10px',
          bgcolor: isActive ? COLORS.primary.main : COLORS.grey[100],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'background-color 0.2s ease',
        }}
      >
        {agent.icon ?? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isActive ? '#FFFFFF' : COLORS.blueGrey[400]}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        )}
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Tooltip title={agent.flowise_agt_nm} placement="top-start" arrow>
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
            {agent.flowise_agt_nm}
          </Typography>
        </Tooltip>

        <Tooltip title={agent.flowise_agt_id} placement="bottom-start" arrow>
          <Typography
            sx={{
              fontSize: '12px',
              fontWeight: 500,
              color: COLORS.primary.main,
              lineHeight: 1.4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {agent.flowise_agt_id}
          </Typography>
        </Tooltip>
      </Box>

      {/* Active Check Icon */}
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
          }}
        />
      )}
    </ListItemButton>
  );
};

interface ResponseSidebarProps {
  agents: AgentItem[];
  activeId?: string;
  title?: string;
  onAgentSelect: (agent: AgentItem) => void;
  syncAgentList: () => void;
}

const ResponseSidebar: React.FC<ResponseSidebarProps> = ({
  agents,
  activeId = '',
  title = 'AI Agent List',
  onAgentSelect,
  syncAgentList,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useTranslation();

  const filteredAgents = useMemo(() => {
    if (!searchTerm.trim()) return agents;
    const term = searchTerm.toLowerCase();
    return agents.filter(
      (agent) =>
        agent.flowise_agt_nm.toLowerCase().includes(term) ||
        agent.flowise_agt_id.toLowerCase().includes(term),
    );
  }, [agents, searchTerm]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [],
  );

  return (
    <Box
      sx={{
        width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%',
        bgcolor: COLORS.background.default,
        borderRight: `1px solid ${COLORS.grey[200]}`,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
        overflowX: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
        borderTopLeftRadius: 16,
        borderBottomLeftRadius: 16,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isOpen ? 'space-between' : 'center',
          p: 1,
          height: 48,
          borderBottom: `1px solid ${COLORS.grey[200]}`,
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
          sx={{ ml: '-10px' }}
        >
          <IconButton
            aria-label={isOpen ? t('Collapse sidebar') : t('Expand sidebar')}
            onClick={() => setIsOpen(!isOpen)}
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
                  fontSize: '14px',
                }}
              >
                {t(title)}
              </Typography>

              <Chip
                label={agents.length}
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

              <Button
                variant="text"
                size="small"
                startIcon={<SyncIcon />}
                onClick={syncAgentList}
              >
                {t('Sync Agents')}
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      {/* Search input */}
      {isOpen && (
        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderBottom: `1px solid ${COLORS.grey[200]}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              borderBottom: `2px solid ${COLORS.grey[200]}`,
              pb: 0.5,
              transition: 'border-color 0.2s ease',
              '&:focus-within': {
                borderColor: COLORS.primary.main,
              },
            }}
          >
            <SearchIcon sx={{ fontSize: 18, color: COLORS.text.disabled }} />
            <InputBase
              placeholder={t('Agent Name Search')}
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{
                fontSize: '13px',
                flex: 1,
                color: COLORS.text.primary,
                '& input::placeholder': {
                  color: COLORS.text.disabled,
                  opacity: 1,
                },
              }}
              inputProps={{
                'aria-label': t('Search agents by name'),
              }}
            />
          </Box>
        </Box>
      )}

      {/* Agent list */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        {isOpen ? (
          <List disablePadding sx={{ py: 0.5 }}>
            {filteredAgents.length > 0 ? (
              filteredAgents.map((agent, index) => (
                <AgentCard
                  key={agent.flowise_agt_id}
                  agent={agent}
                  isActive={activeId === agent.flowise_agt_id}
                  index={index}
                  onSelect={onAgentSelect}
                />
              ))
            ) : (
              <Box p={2} textAlign="center">
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '13px' }}
                >
                  {searchTerm
                    ? t('No agents matching "{{term}}"', {
                        term: searchTerm,
                      })
                    : t('No agents available')}
                </Typography>
              </Box>
            )}
          </List>
        ) : null}
      </Box>
    </Box>
  );
};

export default ResponseSidebar;
