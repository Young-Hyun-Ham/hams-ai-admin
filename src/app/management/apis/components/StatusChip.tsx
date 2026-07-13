import * as React from 'react';
import {
  alpha,
  Chip,
  Stack,
  SvgIcon,
  SvgIconProps,
  Typography,
  useTheme,
} from '@mui/material';

import { Status } from '@/lib/types/apis';

function CircleCheckBigIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" fill="none" />
      <path d="m9 11 3 3L22 4" fill="none" />
    </SvgIcon>
  );
}

function CircleXIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path d="M15 9 9 15" />
      <path d="M9 9 15 15" />
    </SvgIcon>
  );
}

function ClockIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </SvgIcon>
  );
}

export default function StatusChip({ value }: { value: Status }) {
  const theme = useTheme();
  const map: Record<
    Status,
    {
      label: string;
      color: string;
      Icon: (props: SvgIconProps) => React.JSX.Element;
    }
  > = {
    SUCCESS: {
      label: 'SUCCESS',
      color: theme.palette.success.main,
      Icon: CircleCheckBigIcon,
    },
    ERROR: {
      label: 'ERROR',
      color: theme.palette.error.main,
      Icon: CircleXIcon,
    },
    PROCESSING: {
      label: 'PROCESSING',
      color: theme.palette.warning.main,
      Icon: ClockIcon,
    },
  };

  const { label, color, Icon } = map[value];
  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      <Icon
        sx={{
          fontSize: 20,
          color,
          '& *': {
            stroke: 'currentColor',
            strokeWidth: 2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            fill: 'none',
          },
        }}
      />

      <Chip
        label={
          <Typography variant="caption" sx={{ fontWeight: 600, color }}>
            {label}
          </Typography>
        }
        variant="filled"
        sx={{
          height: 24,
          borderRadius: 999,
          bgcolor: alpha(color, 0.16),
          color,
          border: 'none',
          '& .MuiChip-label': { px: 1.25, lineHeight: 1.2 },
        }}
      />
    </Stack>
  );
}
