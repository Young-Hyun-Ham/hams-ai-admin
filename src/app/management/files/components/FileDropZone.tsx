'use client';

import { Box, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useTranslation } from 'react-i18next';

type Props = {
  visible: boolean;
  onFiles: (files: File[]) => void;
};

export default function GlobalDropZone({ visible, onFiles }: Props) {
  const { t } = useTranslation(); // i18n
  if (!visible) return null;

  return (
    <Box
      // FULL AREA
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files || []);
        if (files.length) onFiles(files);
      }}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        pointerEvents: 'auto',
      }}
    >
      {/* MAIN UI */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',

          width: 600,
          height: 300,
          borderRadius: 3,

          background: 'rgba(124,110,255,0.15)',
          border: '3px dashed #6B7CFF',
          backdropFilter: 'blur(3px)',
          opacity: 1,

          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',

          boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
        }}
      >
        <CloudUploadIcon
          sx={{
            fontSize: 80,
            color: '#3F51F5',
            mb: 2,
          }}
        />

        <Box
          sx={{
            background: 'rgba(255,255,255,0.9)',
            px: 3,
            py: 1.2,
            borderRadius: '20px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        >
          <Typography fontSize={15} color="#444" fontWeight={500}>
            {t('Drag the file to upload and place it here')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
