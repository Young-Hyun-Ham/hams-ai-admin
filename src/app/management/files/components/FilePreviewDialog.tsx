'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Button,
  Slide,
  Tooltip,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { useTranslation } from 'react-i18next';

// --- ICONS ---
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import { OriginalDocumentFile } from '@/lib/types/document';
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface Props {
  open: boolean;
  file: OriginalDocumentFile | null;
  url: string | null;
  onClose: () => void;
  onDownload: () => void;
}

export default function FilePreviewDialog({
  open,
  file,
  url,
  onClose,
  onDownload,
}: Props) {
  const [zoomLevel, setZoomLevel] = useState(1);
  useEffect(() => {
    if (open) {
      setZoomLevel(1);
    }
  }, [open, file]);

  const { t } = useTranslation(); // i18n
  if (!file || !url) return null;

  // --- CHECK FILE TYPE ---
  const type = file.docTpCd?.toUpperCase();
  const isImage = ['PNG', 'JPG', 'JPEG', 'GIF', 'SVG', 'WEBP', 'BMP'].includes(
    type || '',
  );
  const isPdf = type === 'PDF';
  const isVideo = ['MP4', 'WEBM', 'OGG', 'MOV'].includes(type || '');
  const isAudio = ['MP3', 'WAV'].includes(type || '');

  // --- ZOOM HANDLERS ---
  const handleZoomIn = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel((prev) => Math.min(prev + 0.25, 5));
  };

  const handleZoomOut = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel((prev) => Math.max(prev - 0.25, 0.25));
  };

  const handleResetZoom = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setZoomLevel(1);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!isImage) return;
    if (e.deltaY < 0) {
      setZoomLevel((prev) => Math.min(prev + 0.1, 5));
    } else {
      setZoomLevel((prev) => Math.max(prev - 0.1, 0.25));
    }
  };

  // --- RENDER CONTENT ---
  const renderContent = () => {
    // 1. IMAGE
    if (isImage) {
      return (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            cursor: zoomLevel > 1 ? 'grab' : 'default',
          }}
          onWheel={handleWheel}
        >
          <Box
            component="img"
            src={url}
            alt={file.fileName}
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
              userSelect: 'none',
              transition: 'transform 0.1s ease-out',
              transform: `scale(${zoomLevel})`,
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </Box>
      );
    }

    // 2. PDF
    if (isPdf) {
      return (
        <Box
          component="iframe"
          src={url}
          title="PDF Preview"
          sx={{
            width: '80vw',
            height: '90vh',
            border: 'none',
            bgcolor: 'white',
            borderRadius: 1,
            boxShadow: 3,
          }}
        />
      );
    }

    // 3. VIDEO
    if (isVideo) {
      return (
        <Box
          component="video"
          controls
          autoPlay
          src={url}
          sx={{ maxWidth: '100%', maxHeight: '100%', outline: 'none' }}
          onClick={(e) => e.stopPropagation()}
        />
      );
    }

    // 4. AUDIO
    if (isAudio) {
      return (
        <Box
          component="audio"
          controls
          autoPlay
          src={url}
          sx={{ width: '500px', maxWidth: '90%' }}
          onClick={(e) => e.stopPropagation()}
        />
      );
    }

    // 5. UNSUPPORTED (Word, Excel...)
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap={3}
        sx={{ color: '#E0E0E0', textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        <InsertDriveFileIcon sx={{ fontSize: 100, opacity: 0.5 }} />
        <Box>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {t('No preview available')}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.7 }}>
            {t('Try downloading the file to view it.')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<DownloadIcon />}
          onClick={onDownload}
          sx={{
            mt: 2,
            bgcolor: '#8AB4F8',
            color: '#202124',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '24px',
            px: 4,
            '&:hover': { bgcolor: '#AECBFA' },
          }}
        >
          {t('Download')}
        </Button>
      </Box>
    );
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      PaperProps={{
        sx: {
          bgcolor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          },
        },
      }}
    >
      {/* HEADER TOOLBAR */}
      <AppBar
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bgcolor: 'rgba(0,0,0,0.4)',
          boxShadow: 'none',
          zIndex: 1300,
          backdropFilter: 'blur(4px)',
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onClose}
            aria-label="close"
            sx={{ mr: 2 }}
          >
            <CloseIcon />
          </IconButton>

          <Typography
            sx={{ ml: 1, flex: 1, color: '#fff' }}
            variant="h6"
            component="div"
            noWrap
          >
            {file.fileName}
          </Typography>

          {/* ZOOM CONTROLS */}
          {isImage && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                mr: 2,
                bgcolor: 'rgba(255,255,255,0.1)',
                borderRadius: 2,
                px: 1,
              }}
            >
              <Tooltip title="Zoom Out">
                <IconButton onClick={handleZoomOut} sx={{ color: 'white' }}>
                  <RemoveIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Typography
                variant="caption"
                sx={{
                  color: 'white',
                  minWidth: 40,
                  textAlign: 'center',
                  fontWeight: 600,
                  userSelect: 'none',
                }}
              >
                {Math.round(zoomLevel * 100)}%
              </Typography>

              <Tooltip title="Zoom In">
                <IconButton onClick={handleZoomIn} sx={{ color: 'white' }}>
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Reset Zoom">
                <IconButton onClick={handleResetZoom} sx={{ color: 'white' }}>
                  <RestartAltIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}

          <Button
            color="inherit"
            onClick={onDownload}
            startIcon={<DownloadIcon />}
            sx={{
              textTransform: 'none',
              bgcolor: 'rgba(255,255,255,0.1)',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              borderRadius: '8px',
              px: 2,
            }}
          >
            {t('Download')}
          </Button>
        </Toolbar>
      </AppBar>

      {/* MAIN CONTENT AREA */}
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pt: '64px',
          pb: 2,
          px: 2,
          overflow: 'hidden',
        }}
        onClick={onClose}
      >
        <Box onClick={(e) => e.stopPropagation()}>{renderContent()}</Box>
      </Box>
    </Dialog>
  );
}
