import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  DialogContentText,
} from '@mui/material';

export type AlertDialogProps = {
  open: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function AlertDialog({
  open,
  title = 'Alert',
  message = 'An item has already been created with an Intent ID. Are you sure you want to remove and recreate existing information?',
  onClose,
  onConfirm,
}: AlertDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: 3,
          minWidth: 520,
          background: '#f6fbfd',
          boxShadow: '0 6px 20px rgba(35, 67, 93, 0.12)',
          p: 2,
        },
      }}
      disableEscapeKeyDown
    >
      <DialogTitle sx={{ p: 2, pb: 1, textAlign: 'center' }}>
        {title}
      </DialogTitle>

      <DialogContent sx={{ px: 6, pb: 3 }}>
        <DialogContentText
          variant="body1"
          sx={{ fontSize: 16, color: '#111827' }}
        >
          {message}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'flex-end', pb: 4 }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            textTransform: 'none',
            borderRadius: '999px',
            minWidth: 112,
            paddingX: 3,
            paddingY: 1,
            boxShadow: 'none',
            background: '#E6F3FF',
            color: '#0F62FE',
            fontWeight: 600,
            '&:hover': { background: '#D6EEFF' },
          }}
        >
          Cancel
        </Button>

        <Button
          onClick={onConfirm}
          variant="contained"
          sx={{
            textTransform: 'none',
            borderRadius: '999px',
            minWidth: 150,
            paddingX: 3,
            paddingY: 1,
            background: '#314153',
            color: '#fff',
            fontWeight: 600,
            boxShadow: 'none',
            '&:hover': { background: '#25303a' },
          }}
        >
          Create Intent
        </Button>
      </DialogActions>
    </Dialog>
  );
}
