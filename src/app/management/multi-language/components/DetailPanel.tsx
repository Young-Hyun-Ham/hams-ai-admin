'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import DescriptionIcon from '@mui/icons-material/Description';

import InputWithLabel from '@/components/common/Input';
import { COLORS } from '@/lib/theme';
import { Option } from '@/lib/types/language';

import { KeyItem } from './KeyTable';

/* ============================== Types ============================== */

interface DetailPanelProps {
  dataSelected: KeyItem | null;
  activeLanguages: Option[];
  onDetailChange: (field: string, value: string) => void;
}

/* ============================== Component ============================== */
/**
 * DetailPanel
 * Displays key information and translations for the selected key.
 */
export default function DetailPanel({
  dataSelected,
  activeLanguages,
  onDetailChange,
}: DetailPanelProps) {
  const { t } = useTranslation();

  /* ============================== Empty State ============================== */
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
        <DescriptionIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
        <Typography
          variant="body2"
          color={COLORS.blueGrey[200]}
          textAlign="center"
        >
          {t('Please Select the Main Key')}
        </Typography>
      </Box>
    );
  }

  /* ============================== Render ============================== */
  return (
    <Box
      flex={1}
      display="flex"
      flexDirection="column"
      sx={{ overflow: 'hidden', height: '100%' }}
    >
      {/* ============================== Key Name ============================== */}
      <Box p={1}>
        <Box display="flex" flexDirection="column" gap={1}>
          <InputWithLabel
            fullWidth
            size="medium"
            required
            label={t('Key Name')}
            placeholder={t('Please enter the key name')}
            value={dataSelected.keyName || ''}
            onChange={(e) => onDetailChange('keyName', e.target.value)}
            maxLengthInput={200}
          />
        </Box>
      </Box>

      {/* ============================== Translations ============================== */}
      <Box p={1} display="flex" flexDirection="column" flex={1} minHeight={0}>
        <Box
          display="flex"
          flexDirection="column"
          gap={2}
          flex={1}
          minHeight={0}
        >
          {activeLanguages
            .filter((lang) => lang.value !== 'all')
            .map((lang) => {
              const fieldName = lang.value;

              return (
                <InputWithLabel
                  key={fieldName}
                  fullWidth
                  size="medium"
                  label={t(lang.label)}
                  placeholder={t('Please enter {{language}} key translation', {
                    language: lang.label,
                  })}
                  value={dataSelected[fieldName] || ''}
                  onChange={(e) => onDetailChange(fieldName, e.target.value)}
                  maxLengthInput={4000}
                />
              );
            })}

          {activeLanguages.filter((lang) => lang.value !== 'all').length ===
            0 && (
            <Typography
              variant="caption"
              color="text.secondary"
              textAlign="center"
              py={2}
            >
              {t(
                'Please select specific languages in the filter bar to edit translations.',
              )}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
