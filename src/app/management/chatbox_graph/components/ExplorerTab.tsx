'use client';

import React, { useState } from 'react';
import { Box, Typography, Paper, Collapse } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@/lib/theme';

interface TreeItemProps {
  label: string;
  isFolder?: boolean;
  isTopic?: boolean;
  isOpenDefault?: boolean;
  children?: React.ReactNode;
  infoText?: string;
  isHighlighted?: boolean;
}

const TreeItem: React.FC<TreeItemProps> = ({
  label,
  isFolder = false,
  isTopic = false,
  isOpenDefault = false,
  children,
  infoText,
  isHighlighted = false,
}) => {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  const handleToggle = () => {
    if (isFolder || isTopic) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <Box>
      <Box
        onClick={handleToggle}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: '6px',
          cursor: 'pointer',
          bgcolor: isHighlighted
            ? COLORS.primary.states.selected
            : 'transparent',
          color: isHighlighted ? COLORS.primary.main : 'text.primary',
          fontWeight: isHighlighted || isFolder ? 'bold' : 'normal',
          '&:hover': {
            bgcolor: isHighlighted
              ? COLORS.primary.states.selected
              : COLORS.grey[100],
          },
          transition: 'all 0.15s',
        }}
      >
        <Typography fontSize={14}>
          {isFolder ? (isOpen ? '📂' : '📁') : isTopic ? '📂' : '📄'}
        </Typography>
        <Typography fontSize={13} sx={{ flexGrow: 1 }}>
          {label}
        </Typography>
        {infoText && (
          <Typography
            fontSize={10}
            color="text.secondary"
            sx={{ opacity: 0.7 }}
          >
            {infoText}
          </Typography>
        )}
      </Box>
      {children && (isFolder || isTopic) && (
        <Collapse in={isOpen}>
          <Box
            sx={{
              ml: 3,
              mt: 0.5,
              borderLeft: `1px solid ${COLORS.grey[300]}`,
              pl: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            {children}
          </Box>
        </Collapse>
      )}
    </Box>
  );
};

export default function ExplorerTab() {
  const { t } = useTranslation();

  return (
    <Box height="100%" sx={{ overflowY: 'auto', p: 1 }}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: `1px solid ${COLORS.grey[300]}`,
          borderRadius: '12px',
          bgcolor: COLORS.common.white,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100%',
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
          pb={1.5}
          borderBottom={`1px solid ${COLORS.grey[100]}`}
        >
          <Typography
            variant="h6"
            fontSize={14}
            fontWeight="black"
            sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            {t('Enterprise RAG Hierarchy')}
          </Typography>
          <Box
            component="span"
            sx={{
              fontSize: 10,
              bgcolor: COLORS.grey[100],
              px: 1.5,
              py: 0.5,
              borderRadius: '4px',
              color: 'text.secondary',
              fontWeight: 500,
            }}
          >
            {t('PostgreSQL Cloud')}
          </Box>
        </Box>

        <Box display="flex" flexDirection="column" gap={0.5}>
          {/* Commercial */}
          <TreeItem
            label={t('Commercial')}
            isFolder
            infoText="FRC, VSC, BSA..."
          />

          {/* Customer Service */}
          <TreeItem label={t('Customer Service')} isFolder />

          {/* Logistics (Expanded) */}
          <TreeItem label={t('Logistics')} isFolder isOpenDefault isHighlighted>
            <TreeItem label={t('Service Network (SNM)')} />

            {/* Facility Expense (Expanded) */}
            <TreeItem
              label={t('Facility Expense (FCX)')}
              isFolder
              isOpenDefault
            >
              {/* Topic Node */}
              <Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 1,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: COLORS.primary.main,
                    fontWeight: 'bold',
                    bgcolor: COLORS.primary.states.selected,
                    '&:hover': {
                      bgcolor: COLORS.primary.states.focus,
                    },
                    transition: 'all 0.15s',
                  }}
                >
                  <Typography fontSize={13}>★</Typography>
                  <Typography fontSize={12} sx={{ flexGrow: 1 }}>
                    {t('[Topic] Busan New Port Terminal Cost Settlement Rule')}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    ml: 3,
                    mt: 0.5,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.5,
                  }}
                >
                  <Typography
                    fontSize={11}
                    color="text.secondary"
                    sx={{
                      p: 1,
                      borderBottom: `1px dotted ${COLORS.grey[200]}`,
                      '&:hover': { color: 'text.primary', cursor: 'help' },
                    }}
                  >
                    • {t('THC Invoice Verification Logic (CHK-441)')}
                  </Typography>
                  <Typography
                    fontSize={11}
                    color="text.secondary"
                    sx={{
                      p: 1,
                      '&:hover': { color: 'text.primary', cursor: 'help' },
                    }}
                  >
                    • {t('AP Auto-Transfer Rule (CHK-442)')}
                  </Typography>
                </Box>
              </Box>
            </TreeItem>

            <TreeItem label={t('Demurrage & Detention (DND)')} />
          </TreeItem>

          {/* Equipment */}
          <TreeItem label={t('Equipment')} isFolder />

          {/* Vessel */}
          <TreeItem label={t('Vessel')} isFolder />

          {/* Finance */}
          <TreeItem label={t('Finance')} isFolder />
        </Box>
      </Paper>
    </Box>
  );
}
