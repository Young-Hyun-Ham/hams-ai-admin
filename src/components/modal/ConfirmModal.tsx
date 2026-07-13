// @/components/modal/ConfirmModal.tsx
import React from 'react';
import {
  Button,
  ButtonProps,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import Divider from '@mui/material/Divider';
import { t } from 'i18next';

import { COLORS } from '@/lib/theme';
import { AlertOptions } from '@/lib/types/common';

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmButton?: React.ReactNode;
  type?: 'POPUP' | 'ALERT' | 'CONFIRM';
  options?: AlertOptions;
}

export const ConfirmButton: React.FC<ButtonProps> = ({
  children,
  ...props
}) => {
  return (
    <Button variant="contained" sx={{ height: 30, lineHeight: 0 }} {...props}>
      {children}
    </Button>
  );
};

export const Message: React.FC<React.PropsWithChildren> = ({ children }) => {
  return (
    <Typography
      sx={{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '20px',
        color: COLORS.blueGrey[400],
        whiteSpace: 'pre-wrap',
      }}
    >
      {children}
    </Typography>
  );
};

export default function ConfirmModal({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmButton = 'OK',
  type,
  options,
}: ConfirmModalProps) {
  const onClose = (reason: 'backdropClick' | 'escapeKeyDown') => {
    if (reason !== 'backdropClick' && type !== 'POPUP') {
      onCancel();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: {
          style: {
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
          },
        },
      }}
      sx={{
        '& .MuiPaper-root': {
          borderRadius: 4,
          p: 0,
          overflow: 'hidden',
          mx: 0,
          whiteSpace: 'pre-wrap',
          ...(() => {
            let width = options?.size ?? '384px';
            if (type !== 'POPUP') {
              switch (options?.size) {
                case 'xs':
                  width = '384px';
                  break;
                case 'sm':
                  width = '512px';
                  break;
                case 'md':
                  width = '720px';
                  break;
              }
              return { width, maxWidth: width, overflowWrap: 'break-word' };
            }
            return {
              maxWidth: options?.size ?? '720px',
              width: options?.size ?? '720px',
            };
          })(),
        },
      }}
    >
      <DialogTitle
        sx={() => {
          if (type === 'POPUP') {
            return { pt: 1.25, pb: 0.75, px: 1.5 };
          }
          return { pt: 3, pb: 0, px: 3 };
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: 16,
              lineHeight: 1.5,
              ...(() => {
                if (type === 'POPUP') {
                  return {
                    width: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  };
                }
                return {};
              })(),
            }}
          >
            {title}
          </Typography>
          {/* <IconButton size="small" onClick={onCancel}>
            <CloseIcon />
          </IconButton> */}
        </Stack>
      </DialogTitle>
      {type === 'POPUP' && <Divider />}
      <DialogContent
        sx={() => {
          if (type === 'POPUP') {
            return { p: 1.5 };
          }
          return {
            pt: '8px !important',
            px: 3,
            pb: 3,
            minWidth: 350,
          };
        }}
      >
        {typeof message === 'string' ? <Message>{message}</Message> : message}
      </DialogContent>
      <Divider />
      <DialogActions
        sx={() => {
          if (type === 'POPUP') {
            return { py: 1.5, px: 2 };
          }
          return { py: 2, px: 3 };
        }}
      >
        {type !== 'ALERT' && type !== 'POPUP' && (
          <Button
            onClick={onCancel}
            variant="outlined"
            sx={{
              color: COLORS.text.primary,
              borderColor: COLORS.grey[600],
              height: 30,
              lineHeight: 0,
            }}
          >
            {t('CANCEL')}
          </Button>
        )}
        {/* autoFocus를 통해 Enter 키로 바로 확인 가능 */}
        {typeof confirmButton === 'string' ? (
          <Button
            onClick={onConfirm}
            variant={type !== 'ALERT' ? 'contained' : 'outlined'}
          >
            {' '}
            {confirmButton}{' '}
          </Button>
        ) : (
          confirmButton
        )}
      </DialogActions>
    </Dialog>
  );
}
