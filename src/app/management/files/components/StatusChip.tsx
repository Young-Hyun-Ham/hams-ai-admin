'use client';

import { Box } from '@mui/material';

const STATUS_COLORS = {
  New: { bg: '#8DCFF2', text: '#000000' },
  Processing: { bg: '#FFD600', text: '#000000' },
  Success: { bg: '#4DB6AC', text: '#FFFFFF' },
  Fail: { bg: '#FF5252', text: '#FFFFFF' },
  Waiting: { bg: '#BDBDBD', text: '#000000' },
  Default: { bg: '#8DCFF2', text: '#000000' },
};

export default function StatusChip({ status }: { status?: string }) {
  const value = status?.trim() ?? '';
  const isNumeric = /^\d+$/.test(value);

  const config =
    STATUS_COLORS[value as keyof typeof STATUS_COLORS] ||
    (isNumeric ? STATUS_COLORS.Default : STATUS_COLORS.Default);

  return (
    <Box
      sx={{
        bgcolor: config.bg,
        color: config.text,
        fontSize: '13px',
        fontWeight: 500,
        px: 0.8,
        py: 0.1,
        borderRadius: '8px',
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 1.1,
        height: '20px',
      }}
    >
      {value || 'None'}
    </Box>
  );
}
