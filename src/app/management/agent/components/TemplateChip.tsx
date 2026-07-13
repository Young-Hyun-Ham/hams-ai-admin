'use client';

/* ============================ React & Libraries ============================ */
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

/* ============================ Types & Config ============================ */
import { TEMPLATE_TYPE_CONFIG, type TemplateChipType } from '@/lib/types/agent';

/* ============================ Theme ============================ */
import { COLORS } from '@/lib/theme';

/* ============================ Props ============================ */
type FontSize = 'small' | 'medium';

interface Props {
  type: TemplateChipType;
  label: string;
  hasIcon?: boolean;
  size?: FontSize;
}

/* ============================================================================
 * TemplateChip
 * Visual chip component for displaying template type
 * ============================================================================ */
export default function TemplateChip({
  type,
  hasIcon = true,
  label,
  size = 'medium',
}: Props) {
  const { t } = useTranslation();

  const config = TEMPLATE_TYPE_CONFIG[type];
  if (!config) return null;

  const Icon = hasIcon && 'Icon' in config ? config.Icon : undefined;

  return (
    <Box
      display="inline-flex"
      alignItems="center"
      gap={1}
      px={1}
      py="2px"
      borderRadius="999px"
      sx={{
        backgroundColor: config.background,
        height: size === 'small' ? '18px' : '20px',
        fontSize: 10,
      }}
    >
      {Icon && (
        <Icon
          sx={{
            fontSize: size === 'small' ? 12 : 16,
            color: config.iconColor,
          }}
        />
      )}

      <Typography
        fontSize={size === 'small' ? 10 : 12}
        fontWeight={500}
        sx={{
          color: COLORS.text.primary,
          lineHeight: 1.4,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}
