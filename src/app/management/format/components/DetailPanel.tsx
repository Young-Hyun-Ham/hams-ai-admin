'use client';

/* ============================ React & i18n ============================ */
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
/* ============================ MUI Components ============================ */
import { Box, Typography } from '@mui/material';
import WebAssetIcon from '@mui/icons-material/WebAsset';

/* ============================ Internal Components ============================ */
import MonacoEditor from './MonacoEditor';

import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { ActiveChip } from '@/components/grid/StatusChip';
/* ============================ Types & Constants ============================ */
import { FormatRes } from '@/lib/types/format';
import { Option } from '@/lib/types/chunk';
import { COLORS } from '@/lib/theme';

/* ============================ Props ============================ */
interface DetailPanelProps {
  dataSelected: FormatRes | null;
  mainTypeOptions: Option[];
  subTypeMap: Record<string, Option[]>;
  onDetailChange: (field: string, value: string) => void;
}

/* ============================ Component ============================ */
/**
 * DetailPanel
 * Displays and edits detailed information of a selected format item.
 */
export default function DetailPanel({
  dataSelected,
  onDetailChange,
  mainTypeOptions,
  subTypeMap,
}: DetailPanelProps) {
  const { t } = useTranslation();

  /* ============================ Derived Data ============================ */
  const subTypeOptions = useMemo(() => {
    const tempTpCd = dataSelected?.temp_tp_cd;
    if (!tempTpCd) return [];
    return subTypeMap[tempTpCd] ?? [];
  }, [dataSelected?.temp_tp_cd, subTypeMap]);

  /* ============================ Empty State ============================ */
  if (!dataSelected) {
    return (
      <Box
        flex={1}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        sx={{ color: COLORS.blueGrey[400], p: 4 }}
      >
        <WebAssetIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
        <Typography
          variant="body2"
          color={COLORS.blueGrey[200]}
          textAlign="center"
        >
          {t('Click the format on the left to view')}
        </Typography>
        <Typography
          variant="body2"
          color={COLORS.blueGrey[200]}
          textAlign="center"
        >
          {t('the detailed information.')}
        </Typography>
      </Box>
    );
  }

  /* ============================ Main Render ============================ */
  return (
    <Box
      flex={1}
      display="flex"
      flexDirection="column"
      sx={{ overflow: 'hidden', height: '100%' }}
    >
      {/* ============================ Basic Information ============================ */}
      <Box p={1} borderColor={COLORS.blueGrey[100]}>
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Basic Information')}
        </Typography>

        <Box display="flex" flexDirection="column" gap={1}>
          <Box display="flex" gap={1}>
            {/* Status */}
            <SelectWithLabel
              required
              label={t('Status')}
              size="medium"
              sx={{ minWidth: 200 }}
              options={[
                { label: t('Active'), value: 'Y' },
                { label: t('Inactive'), value: 'N' },
              ]}
              value={dataSelected.use_yn || 'Y'}
              onChange={(e) =>
                onDetailChange('use_yn', e.target.value as string)
              }
              renderValue={(value) => <ActiveChip active={value as string} />}
            />

            {/* Main Type */}
            <Box flex={1}>
              <SelectWithLabel
                required
                label={t('Main Type')}
                size="medium"
                sx={{ minWidth: 200 }}
                options={mainTypeOptions}
                value={dataSelected.temp_tp_cd || ''}
                onChange={(e) => {
                  const value = e.target.value as string;
                  onDetailChange('temp_tp_cd', value);
                  onDetailChange('temp_tp_dtl_cd', '');
                }}
              />
            </Box>

            {/* Sub Type */}
            <Box flex={1}>
              <SelectWithLabel
                required
                label={t('Sub Type')}
                size="medium"
                sx={{ minWidth: 200 }}
                options={subTypeOptions}
                disabled={!dataSelected.temp_tp_cd}
                value={dataSelected.temp_tp_dtl_cd || ''}
                onChange={(e) =>
                  onDetailChange('temp_tp_dtl_cd', e.target.value as string)
                }
              />
            </Box>
          </Box>

          {/* Format Name */}
          <InputWithLabel
            fullWidth
            size="medium"
            required
            label={t('Format Name')}
            placeholder={t('Format Name')}
            value={dataSelected.temp_nm || ''}
            onChange={(e: any) => onDetailChange('temp_nm', e.target.value)}
            maxLengthInput={250}
          />

          {/* Description */}
          <InputWithLabel
            fullWidth
            label={t('Description')}
            size="medium"
            placeholder={t('Please enter the Description')}
            value={dataSelected.temp_des || ''}
            onChange={(e: any) => onDetailChange('temp_des', e.target.value)}
            maxLengthInput={4000}
          />
        </Box>
      </Box>

      {/* ============================ Template Section ============================ */}
      <Box
        p={1}
        borderColor={COLORS.blueGrey[100]}
        display="flex"
        flexDirection="column"
        flex={1}
        minHeight={0}
      >
        <Box
          p={1}
          display="flex"
          flexDirection="column"
          bgcolor="white"
          borderRadius={2}
          border={1}
          borderColor={COLORS.blueGrey[100]}
          overflow="hidden"
          flex={1}
          minHeight={0}
        >
          <Typography
            variant="body2"
            fontWeight={600}
            color={COLORS.blueGrey[900]}
          >
            {t('Template')}
          </Typography>

          <Box display="flex" gap={1} flex={1} minHeight={0}>
            {/* JSON Schema */}
            <Box display="flex" gap={1} flex={1} minHeight={0}>
              <MonacoEditor
                label={t('JSON Schema')}
                required
                language="json"
                value={dataSelected.temp_json_fmt_meta || ''}
                onChange={(v) => onDetailChange('temp_json_fmt_meta', v ?? '')}
              />
            </Box>

            {/* HTML Template */}
            <Box flex={1} minHeight={0}>
              <MonacoEditor
                label={t('HTML Template')}
                required
                language="html"
                value={dataSelected.temp_html_cntn || ''}
                onChange={(v) => onDetailChange('temp_html_cntn', v ?? '')}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
