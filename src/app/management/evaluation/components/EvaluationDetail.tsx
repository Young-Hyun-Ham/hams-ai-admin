'use client';

/* React +───+ */
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* MUI +───+ */
import {
  Box,
  Button,
  Typography,
  Grid,
  Stack,
  Paper,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

/* Internal Components +───+*/
import { METRIC_DEFINITIONS, SCORE_COLORS, getScoreLevel } from './metrics';

/* Types +───+ */
import { Evaluation } from '@/lib/types/evaluation';
import { COLORS } from '@/lib/theme';
import AppCollapse from '@/components/common/AppCollapse';

/* +───+ Props +───+ */
interface DetailPanelProps {
  setView: React.Dispatch<React.SetStateAction<'list' | 'detail'>>;
  dataSelected: Evaluation | null;
}

/*  +───+ Component +───+ */
export default function EvaluationDetail({
  setView,
  dataSelected,
}: DetailPanelProps) {
  /* +───+ States +───+ */
  const { t } = useTranslation();

  /* +───+ Hooks +───+ */
  const metricItems = useMemo(() => {
    if (!dataSelected?.metrics) return [];

    return METRIC_DEFINITIONS.map((def) => {
      const value = dataSelected.metrics[def.key];
      if (value == null) return null;

      const level = getScoreLevel(value, def.invert);
      const color = SCORE_COLORS[level].text;

      return {
        key: def.key,
        label: def.label,
        value,
        color,
      };
    }).filter(Boolean);
  }, [dataSelected]);

  /* +───+ Render +───+ */
  return (
    <Box height="100%" display="flex" flexDirection="column" overflow="auto">
      {/* Header */}
      <Box
        px={1.5}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Evaluations Detail:')}
          <Box component="span">{dataSelected?.eval_exec_snro_nm}</Box>
        </Typography>

        <Button
          size="small"
          variant="text"
          startIcon={<ArrowBackIcon />}
          sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
          onClick={() => {
            setView('list');
          }}
        >
          {t('Back to List')}
        </Button>
      </Box>

      <Divider />

      <Box px={1.5} py={1.5}>
        {/* Score Cards Row */}
        <Grid container columns={12} spacing={1} sx={{ mb: 2 }}>
          {metricItems.map((metric) => (
            <Grid size={{ xs: 12, md: 2 }} key={metric?.label}>
              <Box
                sx={{
                  border: `1px solid ${metric?.color}`,
                  borderLeft: `6px solid ${metric?.color}`, // Thick left border
                  borderRadius: '4px',
                  p: 1,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  height: '100%',
                  bgcolor: 'white',
                  boxShadow: 'none',
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    color: COLORS.text.primary,
                    fontSize: '0.75rem',
                    lineHeight: 1.2,
                  }}
                >
                  {metric?.label}
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight="900"
                  sx={{ color: metric?.color, ml: 1 }}
                >
                  {metric?.value}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              {t('Question')}
            </Typography>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: COLORS.common.white,
                border: `1px solid ${COLORS.primary.light}`,
                borderLeft: `6px solid ${COLORS.primary.main}`,
                borderRadius: '4px',
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ color: COLORS.primary.dark }}
              >
                {dataSelected?.eval_case_quest_cntn}
              </Typography>
            </Paper>
          </Box>

          <Box>
            <AppCollapse title={t('LLM Answer')}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                gutterBottom
              ></Typography>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  bgcolor: COLORS.common.white,
                  border: `1px solid ${COLORS.success.light}`,
                  borderLeft: `6px solid ${COLORS.success.main}`,
                  borderRadius: '4px',
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ color: COLORS.success.dark, whiteSpace: 'pre-line' }}
                >
                  {dataSelected?.eval_case_ans_cntn}
                </Typography>
              </Paper>
            </AppCollapse>
          </Box>

          <Box>
            <AppCollapse title={t('Retrieved Context')}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                gutterBottom
              ></Typography>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  bgcolor: COLORS.grey[50],
                  border: `1px solid ${COLORS.grey[600]}`,
                  borderLeft: `6px solid ${COLORS.grey[700]}`,
                  borderRadius: '4px',
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ color: COLORS.grey[700], whiteSpace: 'pre-line' }}
                >
                  {dataSelected?.eval_case_ctxt.join('\n\n')}
                </Typography>
              </Paper>
            </AppCollapse>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
