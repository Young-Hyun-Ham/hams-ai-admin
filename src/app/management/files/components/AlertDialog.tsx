'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  SxProps,
  Theme,
} from '@mui/material';

interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  color?: 'primary' | 'error' | 'warning' | 'info' | 'success' | 'inherit';
  confirmButtonSx?: SxProps<Theme>;
}

export default function AlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  color = 'primary',
  confirmButtonSx,
}: AlertDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { borderRadius: 2, minWidth: 350, maxWidth: 500 },
      }}
    >
      <DialogTitle sx={{ fontWeight: 600 }} textAlign="center">
        {title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText component="div" sx={{ color: 'text.secondary' }}>
          {description}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, pt: 1 }}>
        <Button
          onClick={onClose}
          color="inherit"
          sx={{ color: 'text.secondary' }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          variant="contained"
          color={color}
          disableElevation
          sx={{ fontWeight: 600, ...confirmButtonSx }}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
