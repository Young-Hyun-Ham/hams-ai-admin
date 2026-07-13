import { alpha, Button as MuiButton, Box, Typography } from '@mui/material';
import { Info } from '@mui/icons-material';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';

import useAlert from '@/lib/hooks/useAlert';

type RefType = { value: ''; listener: (val: string) => void };

type Props = {
  deploymentPlan: any;
};

export const useDeploymentReviewModal = () => {
  const { showPopup: open, hidePopup: hideDeploymentReviewModal } = useAlert();
  const sharedState = useRef<RefType>({
    value: '',
    listener: (val: string) => {},
  });

  const showDeploymentReviewModal = (
    title: string,
    handleCancel: (ref: React.MutableRefObject<RefType>) => void,
    handleConfirm: (ref: React.MutableRefObject<RefType>) => void,
    props: Props,
  ) => {
    const Content = () => {
      const { t } = useTranslation();
      return (
        <Box
          sx={{ p: 0 }}
          ref={(childElement: HTMLInputElement) => {
            if (childElement) {
              childElement.parentElement!.style.maxHeight = '600px';
              childElement.parentElement!.style.overflowY = 'auto';
            }
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, mb: 1.5, color: 'text.primary' }}
          >
            {t('Execution Plan (JSON Format)')}
          </Typography>
          <Box
            sx={{
              height: '400px',
              bgcolor: 'white',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
          >
            <Editor
              height="100%"
              defaultLanguage="json"
              value={
                props.deploymentPlan
                  ? JSON.stringify(props.deploymentPlan, null, 2)
                  : '// No plan generated'
              }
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
              }}
            />
          </Box>
          <Box
            sx={{
              mt: 2.5,
              p: 2,
              bgcolor: alpha('#9c27b0', 0.04),
              borderRadius: 2,
              border: '1px solid',
              borderColor: alpha('#9c27b0', 0.1),
            }}
          >
            <Typography
              variant="caption"
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                fontWeight: 600,
              }}
            >
              <Info sx={{ fontSize: 16 }} />
              {t(
                'Once confirmed, this configuration will be deployed to the production environment.',
              )}
            </Typography>
          </Box>
        </Box>
      );
    };

    const Button = () => {
      const { t } = useTranslation();
      return (
        <>
          <MuiButton
            variant="outlined"
            onClick={() => {
              handleCancel(sharedState);
            }}
          >
            {t('Cancel')}
          </MuiButton>
          <MuiButton
            onClick={() => {
              handleConfirm(sharedState);
            }}
          >
            {t('Confirm & Deploy')}
          </MuiButton>
        </>
      );
    };

    return open(title, <Content />, <Button />, { size: '800px' });
  };

  return { showDeploymentReviewModal, hideDeploymentReviewModal };
};
