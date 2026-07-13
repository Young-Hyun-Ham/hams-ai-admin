import { alpha, Button as MuiButton, Box, Typography } from '@mui/material';
import { Code, InfoOutlined } from '@mui/icons-material';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';

import useAlert from '@/lib/hooks/useAlert';

type Props = {
  initialData: any;
  onConfirm: (data: any) => void;
};

export const useRunInputModal = () => {
  const { showPopup: open, hidePopup: hideRunInputModal } = useAlert();
  const jsonValueRef = useRef<string>('');

  const showRunInputModal = (
    title: string,
    handleCancel: () => void,
    props: Props,
  ) => {
    jsonValueRef.current = JSON.stringify(props.initialData, null, 2);

    const Content = () => {
      const { t } = useTranslation();
      const [error, setError] = useState<string | null>(null);

      const handleEditorChange = (value: string | undefined) => {
        jsonValueRef.current = value || '';
        try {
          JSON.parse(jsonValueRef.current);
          setError(null);
        } catch (e) {
          setError(t('Invalid JSON format'));
        }
      };

      return (
        <Box sx={{ mt: 1 }}>
          <Box
            sx={{
              p: 2,
              bgcolor: alpha('#2563eb', 0.04),
              borderRadius: 2,
              border: '1px solid',
              borderColor: alpha('#2563eb', 0.1),
              mb: 2.5,
              display: 'flex',
              gap: 1.5,
              alignItems: 'flex-start',
            }}
          >
            <InfoOutlined
              sx={{ color: 'primary.main', mt: 0.2, fontSize: 20 }}
            />
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.6 }}
            >
              {t(
                'Edit the execution request data (header and ChatbotRequestDto). Ensure it follows a valid JSON format for accurate simulation.',
              )}
            </Typography>
          </Box>

          <Box
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: error ? 'error.main' : 'divider',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              bgcolor: 'white',
            }}
          >
            {/* Editor Header Bar */}
            <Box
              sx={{
                bgcolor: 'grey.50',
                borderBottom: '1px solid',
                borderColor: 'divider',
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Code sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {t('JSON Payload Editor')}
              </Typography>
            </Box>

            <Box sx={{ height: '400px' }}>
              <Editor
                height="100%"
                defaultLanguage="json"
                defaultValue={jsonValueRef.current}
                theme="vs-light"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  formatOnPaste: true,
                  formatOnType: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  renderLineHighlight: 'none',
                }}
                onChange={handleEditorChange}
              />
            </Box>
          </Box>

          {error && (
            <Box
              sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <Typography
                variant="caption"
                color="error"
                sx={{ fontWeight: 600 }}
              >
                {error}
              </Typography>
            </Box>
          )}
        </Box>
      );
    };

    const Buttons = () => {
      const { t } = useTranslation();

      const handleConfirm = () => {
        try {
          const parsed = JSON.parse(jsonValueRef.current);
          props.onConfirm(parsed);
          hideRunInputModal();
        } catch (e) {
          // Error is already shown in Content
        }
      };

      return (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <MuiButton
            variant="outlined"
            onClick={() => {
              handleCancel();
              hideRunInputModal();
            }}
          >
            {t('Cancel')}
          </MuiButton>
          <MuiButton
            variant="contained"
            onClick={handleConfirm}
            sx={{
              bgcolor: '#10b981',
              '&:hover': { bgcolor: '#059669' },
            }}
          >
            {t('Run Flow')}
          </MuiButton>
        </Box>
      );
    };

    return open(title, <Content />, <Buttons />, { size: '600px' });
  };

  return { showRunInputModal, hideRunInputModal };
};
