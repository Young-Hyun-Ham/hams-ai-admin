// @/components/modal/CategoryModal.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';

import { MenuSubLayerType } from '@/lib/types/category';

// Modal이 받을 Props 타입 정의
interface CategoryModalProps {
  open: boolean;
  mode: MenuSubLayerType;
  initialValue?: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export default function CategoryModal({
  open,
  mode,
  initialValue = '',
  onClose,
  onSubmit,
}: CategoryModalProps) {
  const [name, setName] = useState(initialValue);

  // 모달이 열리거나 초기값이 변경될 때 input 값을 업데이트
  useEffect(() => {
    if (open) {
      setName(initialValue);
    }
  }, [open, initialValue]);

  const handleSubmit = () => {
    if (name.trim()) {
      // 이름이 비어있지 않은 경우에만 제출
      onSubmit(name);
    }
  };

  const title = mode === 'Add' ? 'Create Category' : 'Rename Category';
  const submitButtonText = mode === 'Add' ? 'Create' : 'Rename';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          // autoFocus
          margin="dense"
          id="name"
          label="Category Name"
          type="text"
          fullWidth
          variant="standard"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          {submitButtonText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
