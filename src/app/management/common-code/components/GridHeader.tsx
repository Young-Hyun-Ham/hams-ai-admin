'use client';

/* ============================ External Libraries ============================ */
import { Box, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';

/* ============================ Props ============================ */
interface GridHeaderProps {
  title: string;
  count?: number;
  onAdd?: () => void;
  disabled?: boolean;
}

/* ============================ Component ============================ */
/**
 * GridHeader
 * Displays grid title, item count, and add action button.
 */
export default function GridHeader({
  title,
  count,
  onAdd,
  disabled,
}: GridHeaderProps) {
  const { t } = useTranslation();

  return (
    <Box
      px={1.5}
      py={1}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      borderBottom={0}
      borderColor="divider"
    >
      <Typography variant="subtitle1" component="h1" fontWeight="bold">
        {t(title)}
        {typeof count === 'number' && <Box component="span">({count})</Box>}
      </Typography>

      <Button
        variant="text"
        size="small"
        startIcon={<AddIcon />}
        sx={{
          textTransform: 'none',
          fontWeight: 500,
          fontSize: 12,
        }}
        disabled={disabled}
        onClick={onAdd}
      >
        {t('ADD CODE')}
      </Button>
    </Box>
  );
}
