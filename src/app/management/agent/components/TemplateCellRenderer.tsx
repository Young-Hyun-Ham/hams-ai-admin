'use client';

/* ============================ React & Libraries ============================ */
import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Add as AddIcon } from '@mui/icons-material';
import type { ICellRendererParams } from 'ag-grid-community';

import type { AgentGridRow, TemplateTypeCode } from '@/lib/types/agent';

import TemplateChip from './TemplateChip';

interface CustomParams extends ICellRendererParams<AgentGridRow> {
  onOpenTemplate?: (row: AgentGridRow) => void;
}

export default function TemplateCellRenderer(params: CustomParams) {
  const { data, onOpenTemplate } = params;
  const { t } = useTranslation();

  if (!data) return null;

  const { temp_tp_cd, temp_tp_nm, temp_nm } = data;

  const hasValue = Boolean(temp_tp_cd) && Boolean(temp_nm);

  const handleClick = (e: React.MouseEvent) => {
    if (!onOpenTemplate) {
      return;
    }

    e.stopPropagation();
    onOpenTemplate(data);
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      gap={1}
      height="inherit"
      sx={{ cursor: 'pointer', width: '100%' }}
      onClick={handleClick}
    >
      {hasValue ? (
        <>
          <TemplateChip
            type={temp_tp_cd as TemplateTypeCode}
            label={temp_tp_nm as string}
          />
          <Typography fontSize={14} noWrap>
            {temp_nm}
          </Typography>
        </>
      ) : (
        <Box display="flex" alignItems="center" gap={0.5}>
          <AddIcon
            sx={{
              fontSize: 16,
              color: 'text.disabled',
              width: 30,
            }}
          />
          <Typography fontSize={13} color="text.secondary">
            {t('Connecting')}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
