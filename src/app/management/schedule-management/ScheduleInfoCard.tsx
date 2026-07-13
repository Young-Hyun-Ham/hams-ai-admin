import { Box, Chip, Grid, IconButton, Stack, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { t } from 'i18next';

import { COLORS } from '@/lib/theme';
import { ScheduleFormData } from '@/lib/types/schedule';

export function ScheduleInfoCard({
  schedule_name,
  active,
  task,
  schedule,
  last_run_at,
  parameter,
  key_parameter,
  execution,
  onEdit,
  onDelete,
}: ScheduleFormData) {
  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <Box
        sx={{
          bgcolor: '#f6f7f9',
          border: 1,
          borderColor: COLORS.blueGrey[100],
          borderRadius: 2,
          gap: 1,
          px: 2,
          py: 1,
          mb: 1,
          mr: 1,
        }}
      >
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography fontWeight={600} variant="subtitle1">
              {schedule_name}
            </Typography>

            <Chip
              label={active ? 'Active' : 'Inactive'}
              size="small"
              color={active === true ? 'success' : 'default'}
              sx={{
                bgcolor: active === true ? 'success.light' : '#ffd6d6',
                color: active === true ? 'success.dark' : 'error.main',
                fontWeight: 500,
                borderRadius: 0.5,
              }}
            />
          </Stack>
          <Stack direction="row" spacing={1} alignItems="right">
            <IconButton
              size="small"
              onClick={onEdit}
              sx={{
                border: 1,
                borderColor: COLORS.blueGrey[100],
                borderRadius: 0.5,
              }}
            >
              <EditIcon fontSize="small" color="info" />
            </IconButton>
            <IconButton
              size="small"
              onClick={onDelete}
              sx={{
                border: 1,
                borderColor: COLORS.error.main,
                borderRadius: 0.5,
              }}
            >
              <DeleteIcon fontSize="small" color="error" />
            </IconButton>
          </Stack>
        </Box>

        {/* Content */}
        <Box
          display="grid"
          gridTemplateColumns="1fr 1fr"
          columnGap={1.5}
          rowGap={1}
          px={2}
          py={1}
        >
          <Field label={t('Task')} value={task} />
          <Field label={t('Parameter')} value={parameter} />

          <Field label={t('Schedule')} value={schedule} />
          <Field label={t('Key Parameter')} value={key_parameter} />

          <Field label={t('Last Execution')} value={last_run_at} />
          <Field label={t('Number of executions')} value={execution} />
        </Box>
      </Box>
    </Grid>
  );
}

/* Reusable field */
function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '150px 1fr', // label | value
        alignItems: 'center',
        pr: 2,
        columnGap: 1,
      }}
    >
      <Typography
        variant="body2"
        sx={{
          color: 'text.primary',
          fontSize: 14,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>

      <Box
        sx={{
          bgcolor: 'white',
          color: 'text.secondary',
          px: 2,
          py: 1,
          border: 1,
          borderColor: COLORS.blueGrey[100],
          borderRadius: 1,
          fontSize: 14,
          minHeight: '24px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {value}
      </Box>
    </Box>
  );
}
