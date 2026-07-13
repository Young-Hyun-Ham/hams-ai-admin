'use client';

import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
} from '@mui/material';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import MonacoEditor from '../../format/components/MonacoEditor';

interface ExpandableEditorDialogProps {
  title: string;
  value: string;
  onChange: (value: string | undefined) => void;
  language?: 'json' | 'html';
}

const ExpandableEditorDialog: React.FC<ExpandableEditorDialogProps> =
  React.memo(({ title, value, onChange, language = 'json' }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [localValue, setLocalValue] = useState('');

    const handleOpen = useCallback(() => {
      setLocalValue(value);
      setOpen(true);
    }, [value]);

    const handleClose = useCallback(() => {
      setOpen(false);
    }, []);

    const handleApply = useCallback(() => {
      onChange(localValue);
      setOpen(false);
    }, [localValue, onChange]);

    return (
      <>
        <IconButton
          size="small"
          onClick={handleOpen}
          sx={{
            width: 22,
            height: 22,
            color: '#6B7280',
            '&:hover': {
              color: '#374151',
              bgcolor: 'rgba(0,0,0,0.04)',
            },
          }}
        >
          <FullscreenIcon sx={{ fontSize: 18 }} />
        </IconButton>

        <Dialog
          open={open}
          onClose={handleClose}
          fullWidth
          maxWidth="md"
          PaperProps={{
            sx: {
              height: '80vh',
              display: 'flex',
              flexDirection: 'column',
            },
          }}
        >
          <DialogTitle
            component="div"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              py: 1.5,
              px: 2.5,
              borderBottom: '1px solid #E5E7EB',
            }}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              {title}
            </Typography>
            <IconButton size="small" onClick={handleClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              p: 2.5,
              pt: '20px !important',
              minHeight: 0,
            }}
          >
            <MonacoEditor
              language={language}
              value={localValue}
              onChange={(val) => setLocalValue(val || '')}
              fontSize={18}
            />
          </DialogContent>

          <DialogActions
            sx={{
              px: 2.5,
              py: 1.5,
              borderTop: '1px solid #E5E7EB',
            }}
          >
            <Button size="small" onClick={handleClose} color="inherit">
              {t('Cancel')}
            </Button>
            <Button size="small" variant="contained" onClick={handleApply}>
              {t('Apply')}
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  });

ExpandableEditorDialog.displayName = 'ExpandableEditorDialog';

export default ExpandableEditorDialog;
