'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

// Material UI Imports
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  IconButton,
  Button,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

// Internal Components
import InputWithLabel from '@/components/common/Input';

// Types
import { ApiAnalysis } from '@/lib/types/apiAgent';

interface ResponseDetailDialogProps {
  open: boolean;
  onClose: () => void;
  data?: ApiAnalysis | null;
}

/**
 * ResponseDetailDialog Component
 * Displays the full content of a Response (ans_cntn) in a modal dialog.
 */
const ResponseDetailDialog: React.FC<ResponseDetailDialogProps> = ({
  open,
  onClose,
  data,
}) => {
  const { t } = useTranslation();

  /* ============================ Render Helpers ============================ */

  const renderDetailFields = (row: ApiAnalysis) => (
    <>
      <Grid container spacing={2} mb={2}>
        <Grid size={{ xs: 6 }}>
          <InputWithLabel
            label={t('Query with unsatisfactory response')}
            fullWidth
            size="medium"
            value={row.req_qry_cntn}
          />
        </Grid>

        <Grid size={{ xs: 6 }}>
          <InputWithLabel
            label={t('Dissatisfaction Item')}
            fullWidth
            size="medium"
            value={row.issu_tp_nm}
          />
        </Grid>
      </Grid>

      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
        {t('Response')}
      </Typography>

      <InputWithLabel fullWidth multiline minRows={10} value={row.ans_cntn} />
    </>
  );

  /* ============================ Main Render ============================ */

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 600,
        }}
      >
        {t('Response Detail')}
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {data ? (
          renderDetailFields(data)
        ) : (
          <Typography color="error">
            {t('Unable to load response detail.')}
          </Typography>
        )}
      </DialogContent>

      <DialogActions>
        <Button
          variant="contained"
          onClick={onClose}
          sx={{ borderRadius: 2, px: 3 }}
        >
          {t('Close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ResponseDetailDialog;
