import {
  alpha,
  Button as MuiButton,
  Box,
  Typography,
  Chip,
  Paper,
} from '@mui/material';
import {
  Terminal,
  CheckCircle,
  Error as ErrorIcon,
  AccessTime,
  Info,
} from '@mui/icons-material';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';

import useAlert from '@/lib/hooks/useAlert';
import { COLORS } from '@/lib/constants/color';

type RefType = { value: ''; listener: (val: string) => void };

type Props = {
  lastRunResult: any;
};

export const useRunResultModal = () => {
  const { showPopup: open, hidePopup: hideRunResultModal } = useAlert();
  const sharedState = useRef<RefType>({
    value: '',
    listener: (val: string) => {},
  });

  const showRunResultModal = (
    title: string,
    handleCancel: (ref: React.MutableRefObject<RefType>) => void,
    props: Props,
  ) => {
    const Content = () => {
      const { t } = useTranslation();
      const isSuccess = ['Success', 'SUCCESS'].includes(
        props.lastRunResult.status,
      );
      const isError = ['Error', 'ERROR', 'FAILED'].includes(
        props.lastRunResult.status,
      );
      const isSkipped = ['SKIPPED'].includes(props.lastRunResult.status);

      return (
        <Box sx={{ mt: 0 }}>
          {props.lastRunResult ? (
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  mb: 1,
                  gap: 1.5,
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>
                  {props.lastRunResult.nodeName}
                </Typography>
                <Chip
                  icon={
                    isSuccess ? (
                      <CheckCircle />
                    ) : isError ? (
                      <ErrorIcon />
                    ) : (
                      <Info />
                    )
                  }
                  label={props.lastRunResult.status}
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    height: 20,
                    fontSize: '0.65rem',
                    borderRadius: 999,
                    '& .MuiChip-icon': {
                      fontSize: 12,
                      color: 'inherit',
                    },
                    bgcolor: isSuccess
                      ? alpha(COLORS.success.main, 0.1)
                      : isError
                        ? alpha(COLORS.error.main, 0.1)
                        : isSkipped
                          ? alpha(COLORS.warning.main, 0.1)
                          : alpha(COLORS.grey[600], 0.1),
                    color: isSuccess
                      ? COLORS.success.dark
                      : isError
                        ? COLORS.error.dark
                        : isSkipped
                          ? COLORS.warning.dark
                          : COLORS.grey[600],
                    border: '1px solid',
                    borderColor: isSuccess
                      ? alpha(COLORS.success.main, 0.3)
                      : isError
                        ? alpha(COLORS.error.main, 0.3)
                        : isSkipped
                          ? alpha(COLORS.warning.main, 0.3)
                          : alpha(COLORS.grey[600], 0.3),
                  }}
                />
              </Box>

              <Box
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: COLORS.grey[300],
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  bgcolor: COLORS.common.white,
                }}
              >
                {/* Editor Header Bar */}
                <Box
                  sx={{
                    bgcolor: COLORS.grey[50],
                    borderBottom: '1px solid',
                    borderColor: COLORS.grey[300],
                    px: 1,
                    py: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Terminal
                      sx={{ fontSize: 16, color: COLORS.text.secondary }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        color: COLORS.text.secondary,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontSize: '0.65rem',
                      }}
                    >
                      {t('Response Body')}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      color: COLORS.text.disabled,
                    }}
                  >
                    <AccessTime sx={{ fontSize: 12 }} />
                    <Typography variant="caption" sx={{ fontSize: '0.65rem' }}>
                      {props.lastRunResult.timestamp}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ height: '350px' }}>
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    value={JSON.stringify(
                      props.lastRunResult.data || props.lastRunResult.error,
                      null,
                      2,
                    )}
                    theme="vs-light"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 12,
                      readOnly: true,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      lineNumbers: 'on',
                      folding: true,
                      renderLineHighlight: 'none',
                      scrollbar: {
                        vertical: 'auto',
                        horizontal: 'auto',
                      },
                    }}
                  />
                </Box>
              </Box>
            </Box>
          ) : (
            <Typography>{t('No result available.')}</Typography>
          )}
        </Box>
      );
    };

    const Button = () => {
      const { t } = useTranslation();
      return (
        <MuiButton
          variant="outlined"
          onClick={() => {
            handleCancel(sharedState);
          }}
        >
          {t('Cancel')}
        </MuiButton>
      );
    };

    return open(title, <Content />, <Button />, { size: '600px' });
  };

  return { showRunResultModal, hideRunResultModal };
};
