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
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import InputWithLabel from '@/components/common/Input';

// Types
import { CodeChunk } from '@/lib/types/codeChunk';

interface ChunkDetailDialogProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  data?: CodeChunk | null;
}

/**
 * ChunkDetailDialog Component
 * Displays the detailed content of a specific code chunk in a modal.
 */
const ChunkDetailDialog: React.FC<ChunkDetailDialogProps> = ({
  open,
  loading = false,
  onClose,
  data,
}) => {
  const { t } = useTranslation();

  /* ============================ Render Helpers ============================ */

  /**
   * Renders the input fields for chunk metadata
   */
  const renderDetailFields = (chunkData: CodeChunk) => (
    <>
      <Grid container spacing={2} mb={2}>
        <Grid size={{ xs: 4 }}>
          <InputWithLabel
            label={t('Code Type')}
            fullWidth
            size="medium"
            value={chunkData.strm_cd}
          />
        </Grid>

        <Grid size={{ xs: 4 }}>
          <InputWithLabel
            label={t('Table')}
            fullWidth
            size="medium"
            value={chunkData.tab_nm}
          />
        </Grid>

        <Grid size={{ xs: 4 }}>
          <InputWithLabel
            label={t('Code')}
            fullWidth
            size="medium"
            value={chunkData.cd_val_id}
          />
        </Grid>
      </Grid>

      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
        {t('Chunk Content')}
      </Typography>

      <InputWithLabel
        fullWidth
        multiline
        minRows={10}
        value={chunkData?.chnk_txt_val}
      />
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
        {t('Chunk Detail')}
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <AppLoadingOverlay loading={loading} />
        ) : data ? (
          renderDetailFields(data)
        ) : (
          <Typography color="error">
            {t('Unable to load chunk detail.')}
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

export default ChunkDetailDialog;
