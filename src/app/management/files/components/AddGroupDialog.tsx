'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Button,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useRef, useState, useEffect } from 'react';

import { COLORS } from '@/lib/constants/color';

export type GroupDialogMode = 'create' | 'rename' | 'copy';

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  mode?: GroupDialogMode;
  initialName?: string;
  customTitle?: string;
  customButtonLabel?: string;
};

export default function AddGroupDialog({
  open,
  onClose,
  onSave,
  mode = 'create',
  initialName = '',
  customTitle,
  customButtonLabel,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      if (mode === 'create') {
        setName('');
      } else if (mode === 'copy') {
        setName(`${initialName}_copy`);
      } else {
        setName(initialName);
      }
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open, mode, initialName]);

  const getTitle = () => {
    if (customTitle) return customTitle;
    switch (mode) {
      case 'rename':
        return 'Rename Group';
      case 'copy':
        return 'Copy Group';
      default:
        return 'New Group Name';
    }
  };

  const getButtonLabel = () => {
    if (customButtonLabel) return customButtonLabel;
    switch (mode) {
      case 'rename':
        return 'Save';
      case 'copy':
        return 'Copy';
      default:
        return 'Create';
    }
  };

  const handleSubmit = () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Group name is required');
      return;
    }

    if (mode === 'rename' && trimmedName === initialName) {
      onClose();
      return;
    }
    onSave(trimmedName);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { borderRadius: 2, minWidth: 360, p: 1 },
      }}
    >
      {/* TITLE Dynamic */}
      <DialogTitle
        sx={{ display: 'flex', justifyContent: 'space-between', pb: 1 }}
      >
        <Typography fontSize={16} fontWeight={600}>
          {getTitle()}
        </Typography>

        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* INPUT */}
      <DialogContent>
        <TextField
          inputRef={inputRef}
          fullWidth
          size="small"
          value={name}
          placeholder={
            mode === 'copy' ? 'Enter name for copy' : 'Enter group name'
          }
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
          }}
          error={!!error}
          helperText={error}
          sx={{
            mt: 1,
            '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
          }}
        />
      </DialogContent>

      {/* ACTIONS */}
      <DialogActions sx={{ pr: 2, pb: 2 }}>
        <Button
          variant="contained"
          onClick={handleSubmit}
          sx={{
            borderRadius: 1.5,
            px: 3,
            textTransform: 'none',
            bgcolor: COLORS.indigo[900],
            '&:hover': COLORS.indigo[600],
          }}
        >
          {getButtonLabel()}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
