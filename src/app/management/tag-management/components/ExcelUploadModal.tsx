'use client';

import React, { useRef, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
  Box,
  Paper,
  Stack,
  Avatar,
} from '@mui/material';
import {
  Close as CloseIcon,
  FileUpload as FileUploadIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

import { downloadFile } from '@/lib/utils/Utils';
import useAlert from '@/lib/hooks/useAlert';
import { tagService } from '@/lib/api/services/tagService';

interface ExcelUploadModalProps {
  open: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
}

export default function ExcelUploadModal({
  open,
  onClose,
  onUpload,
}: ExcelUploadModalProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { showAlert, showSnackbar } = useAlert();

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const handleDownload = async () => {
    try {
      downloadFile('/templates/tag_template.xlsx', 'tag_template.xlsx');
    } catch (error) {
      console.error('error download excel file:', error);
    }
  };

  const handleUploadFile = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await tagService.uploadExcelTags(selectedFile);
      showSnackbar('success', t('Excel file uploaded successfully.'));
      onUpload(selectedFile);
      onClose();
    } catch (error: any) {
      console.log(error);
      showSnackbar('error', `Error uploading file: ${error.message}`);
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
        }}
      >
        <Typography fontWeight="bold">{t('Excel Upload')}</Typography>
        <IconButton onClick={onClose} size="small" disabled={isUploading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Box display="flex" justifyContent="flex-end">
          <Button
            variant="text"
            startIcon={<DownloadIcon />}
            size="small"
            sx={{ textTransform: 'none', color: '#5C67C7', fontWeight: 'bold' }}
            onClick={handleDownload}
            disabled={isUploading}
          >
            {t('Download')}
          </Button>
        </Box>
        {!selectedFile ? (
          <Box
            sx={{
              border: '2px dashed #D1D5DB',
              borderRadius: 2,
              padding: 6,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backgroundColor: '#F9FAFB',
              transition: 'background-color 0.2s',
              opacity: isUploading ? 0.6 : 1,
              pointerEvents: isUploading ? 'none' : 'auto',
              '&:hover': {
                backgroundColor: '#F3F4F6',
              },
            }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              hidden
              ref={fileInputRef}
              accept=".xlsx, .xls, .csv"
              onChange={handleFileChange}
            />
            <FileUploadIcon sx={{ fontSize: 48, color: '#5C67C7', mb: 1 }} />
            <Typography variant="body1" fontWeight="bold">
              {t('Click or drag and drop')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('XLSX, XLS or CSV (max. 3MB)')}
            </Typography>
          </Box>
        ) : (
          <Paper
            variant="outlined"
            sx={{ p: 2, position: 'relative', bgcolor: 'grey.50' }}
          >
            <IconButton
              size="small"
              onClick={handleRemoveFile}
              disabled={isUploading}
              sx={{
                position: 'absolute',
                top: 5,
                right: 5,
                color: 'error.main',
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>

            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ width: 60, height: 60 }}>
                <InsertDriveFileIcon color="primary" />
              </Avatar>
              <Box sx={{ overflow: 'hidden' }}>
                <Typography variant="subtitle2" noWrap>
                  {selectedFile.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </Typography>
              </Box>
            </Stack>
          </Paper>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="contained"
          disableElevation
          disabled={isUploading}
          sx={{
            backgroundColor: '#F3F4F6',
            color: '#374151',
            '&:hover': { backgroundColor: '#E5E7EB' },
          }}
        >
          {t('CANCEL')}
        </Button>
        <Button
          variant="contained"
          disableElevation
          onClick={handleUploadFile}
          disabled={!selectedFile || isUploading}
          sx={{
            backgroundColor: '#5C67C7',
            '&:hover': { backgroundColor: '#4C55B4' },
          }}
        >
          {isUploading ? t('UPLOADING...') : t('UPLOAD')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
