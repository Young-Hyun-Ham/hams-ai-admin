'use client';

/* ============================ React & i18n ============================ */
import React from 'react';
import { useTranslation } from 'react-i18next';

/* ============================ MUI Components ============================ */
import { Box, Typography } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';

/* ============================ Internal Components ============================ */
import InputWithLabel from '@/components/common/Input';

/* ============================ Types & Constants ============================ */
import { DataColRes, DataItemRes } from '@/lib/types/data';
import { COLORS } from '@/lib/theme';
import DatePicker from '@/components/common/DatePicker';

/* ============================ Props ============================ */
interface DetailPanelProps {
  dataSelected: DataItemRes | null;
  rawColDefs: DataColRes[];
  detailInputs: Record<string, string>;
  onDetailChange: (field: string, value: string) => void;
  onFocus?: () => void;
}

/* ============================ Component ============================ */
/**
 * DetailPanel
 * Displays and edits detailed information of a selected data item.
 */
export default function DetailPanel({
  dataSelected,
  rawColDefs,
  detailInputs,
  onDetailChange,
  onFocus,
}: DetailPanelProps) {
  const { t } = useTranslation();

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
        <DescriptionIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
        <Typography
          variant="body2"
          color={COLORS.blueGrey[200]}
          textAlign="center"
        >
          {t('Please choose a Data')}
        </Typography>
        <Typography
          variant="body2"
          color={COLORS.blueGrey[200]}
          textAlign="center"
        >
          {t('to view the detailed information.')}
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
      {/* ============================ Data Detail Section ============================ */}
      <Box
        p={1}
        borderColor={COLORS.blueGrey[100]}
        sx={{
          overflow: 'auto',
          height: '100%',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        }}
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Data Detail')}
        </Typography>

        <Box display="flex" flexDirection="column" gap={1}>
          {rawColDefs.map((col) => {
            const fieldName = col.attr_col_nm.toLowerCase();
            const isTAT = col.ui_compo_cd === 'TAT'; // Text Area
            const isDAT = col.ui_compo_cd === 'DAT'; // Date
            const isRequired = col.attr_rqrd_yn === 'Y';
            const isMultiline = isTAT || col.ui_compo_cd === 'TXT';

            if (isDAT) {
              const rawValue = detailInputs[fieldName];
              let dateValue: Date | null = null;
              if (rawValue) {
                const parsedDate = new Date(rawValue);
                if (!isNaN(parsedDate.getTime())) {
                  dateValue = parsedDate;
                }
              }

              return (
                <Box
                  key={col.attr_col_nm}
                  display="flex"
                  flexDirection="column"
                >
                  <DatePicker
                    label={col.attr_lab_nm}
                    value={dateValue}
                    onChange={(newDate: Date | null) => {
                      if (!newDate || isNaN(newDate.getTime())) {
                        onDetailChange(fieldName, '');
                        return;
                      }
                      const yyyy = newDate.getFullYear();
                      const mm = String(newDate.getMonth() + 1).padStart(
                        2,
                        '0',
                      );
                      const dd = String(newDate.getDate()).padStart(2, '0');

                      onDetailChange(fieldName, `${yyyy}-${mm}-${dd}`);
                    }}
                    placeholder={col.attr_lab_nm}
                  />
                </Box>
              );
            }

            return (
              <InputWithLabel
                key={col.attr_col_nm}
                fullWidth
                size="medium"
                label={col.attr_lab_nm}
                required={isRequired}
                placeholder={col.attr_lab_nm}
                value={detailInputs[fieldName] || ''}
                onChange={(e) => onDetailChange(fieldName, e.target.value)}
                onFocus={() => onFocus?.()}
                multiline={isMultiline}
                sx={{
                  '& .MuiInputBase-root': {
                    alignItems: isMultiline ? 'flex-start' : 'center',
                    padding: isMultiline ? '0px' : undefined,
                  },
                  '& .MuiInputBase-input': {
                    padding: '8.5px 14px !important',
                  },
                }}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
