'use client';

import React from 'react';
import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useChatboxStore, TabType } from '../store/useChatboxStore';
import SourceTab from './SourceTab';
import MappingTab from './MappingTab';
import ExplorerTab from './ExplorerTab';
import { COLORS } from '@/lib/theme';

export default function RightPanel() {
  const { t } = useTranslation();
  const activeTab = useChatboxStore((s) => s.activeTab);
  const setActiveTab = useChatboxStore((s) => s.setActiveTab);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'source':
        return <SourceTab />;
      case 'mapping':
        return <MappingTab />;
      case 'explorer':
        return <ExplorerTab />;
      default:
        return <SourceTab />;
    }
  };

  const getButtonStyles = (tab: TabType) => {
    const isActive = activeTab === tab;
    return {
      borderBottom: isActive
        ? `2px solid ${COLORS.primary.main}`
        : '2px solid transparent',
      color: isActive ? COLORS.primary.main : COLORS.grey[600],
      fontWeight: isActive ? 'bold' : '500',
      px: 3,
      py: 1.5,
      fontSize: '12px',
      borderRadius: 0,
      minWidth: 'auto',
      textTransform: 'none',
      '&:hover': {
        bgcolor: 'transparent',
        color: COLORS.text.primary,
      },
    };
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      bgcolor={COLORS.grey[50]}
      sx={{ borderLeft: `1px solid ${COLORS.grey[200]}` }}
    >
      {/* Tabs Header */}
      <Box
        display="flex"
        bgcolor={COLORS.common.white}
        px={2}
        pt={1.5}
        borderBottom={`1px solid ${COLORS.grey[200]}`}
        flexShrink={0}
      >
        <Button
          variant="text"
          onClick={() => setActiveTab('source')}
          sx={getButtonStyles('source')}
        >
          {t('Source Content & List')}
        </Button>
        <Button
          variant="text"
          onClick={() => setActiveTab('mapping')}
          sx={getButtonStyles('mapping')}
        >
          {t('Business Logic Mapping')}
        </Button>
        <Button
          variant="text"
          onClick={() => setActiveTab('explorer')}
          sx={getButtonStyles('explorer')}
        >
          {t('Database Explorer')}
        </Button>
      </Box>

      {/* Tab Content Container */}
      <Box flex={1} minHeight={0} p={3}>
        {renderTabContent()}
      </Box>
    </Box>
  );
}
