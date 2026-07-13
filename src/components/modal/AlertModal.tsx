// @/components/modal/AlertModal.tsx

// import {
//   Button,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogContentText,
//   DialogTitle,
// } from '@mui/material';
// import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
// import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
// import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ConfirmModal from '@/components/modal/ConfirmModal';

import { AlertType, AlertOptions } from '@/lib/types/common';

interface AlertModalProps {
  isOpen: boolean;
  title: string;
  message: React.ReactNode;
  type: AlertType;
  handleClose: () => void;
  confirmButton?: string;
  options?: AlertOptions;
}

// 타입에 맞는 아이콘과 색상을 반환하는 헬퍼 객체
// const alertStyles = {
//   success: {
//     icon: <CheckCircleOutlineIcon color="success" sx={{ mr: 1 }} />,
//     color: 'success.main',
//   },
//   error: {
//     icon: <ErrorOutlineIcon color="error" sx={{ mr: 1 }} />,
//     color: 'error.main',
//   },
//   info: {
//     icon: <InfoOutlinedIcon color="info" sx={{ mr: 1 }} />,
//     color: 'info.main',
//   },
//   warning: {
//     icon: <InfoOutlinedIcon color="info" sx={{ mr: 1 }} />,
//     color: 'warning.main',
//   },
// };

export default function AlertModal({
  isOpen,
  title,
  message,
  handleClose,
  confirmButton = 'CLOSE',
  options,
}: AlertModalProps) {
  // const { icon, color } = alertStyles[type] || alertStyles.info;

  return (
    <ConfirmModal
      open={isOpen}
      title={title}
      message={message}
      onConfirm={handleClose}
      onCancel={handleClose}
      confirmButton={confirmButton}
      type={'ALERT'}
      options={options}
    />
  );
}
