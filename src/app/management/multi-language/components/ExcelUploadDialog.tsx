'use client';

import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';

import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';

import useAlert from '@/lib/hooks/useAlert';
import { ExcelClientService } from '@/lib/excel/ExcelClientService';
import { COLORS } from '@/lib/theme';

/* ============================== Types ============================== */

export interface DraftKeyItem {
  id: string;
  keyName: string;
  status: 'Draft';
  languages_summary: string;
  lastModified: string;
  [lang: string]: any;
}

interface UploadFileItem {
  id: string;
  file: File;
  progress: number;
  speed: number;
  status: 'loading' | 'complete' | 'error';
  error?: string;
}

interface ExcelUploadDialogProps {
  open: boolean;
  onClose: () => void;
  onUploadComplete: (rows: DraftKeyItem[]) => void;
}

/* ============================== Component ============================== */
/**
 * ExcelUploadDialog
 * Handles Excel file upload, preview progress, and parsing into draft keys.
 */
export default function ExcelUploadDialog({
  open,
  onClose,
  onUploadComplete,
}: ExcelUploadDialogProps) {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();

  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<UploadFileItem[]>([]);

  const MAX_FILE_SIZE = 3 * 1024 * 1024;

  /* ============================== File Selection ============================== */
  const handleSelectFiles = (fileList: FileList | null) => {
    if (!fileList) return;

    const validFiles: UploadFileItem[] = [];

    Array.from(fileList).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        showSnackbar(
          'error',
          t('"{{fileName}}" exceeds maximum size 3MB', {
            fileName: file.name,
          }),
        );
        return;
      }

      validFiles.push({
        id: `${file.name}-${Date.now()}`,
        file,
        progress: 0,
        speed: 0,
        status: 'loading',
      });
    });

    if (!validFiles.length) return;

    setFiles((prev) => [...prev, ...validFiles]);
    validFiles.forEach(uploadWithRealProgress);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  /* ============================== Upload Progress ============================== */
  const formatSpeed = (bytesPerSecond: number) => {
    if (bytesPerSecond <= 0) return '0kb/s';
    if (bytesPerSecond < 1024 * 1024) {
      return `${(bytesPerSecond / 1024).toFixed(1)}kb/s`;
    }
    return `${(bytesPerSecond / 1024 / 1024).toFixed(1)}mb/s`;
  };

  const uploadWithRealProgress = (fileItem: UploadFileItem) => {
    const reader = new FileReader();
    const startTime = Date.now();

    reader.onprogress = (e) => {
      if (!e.lengthComputable) return;

      const elapsedSec = (Date.now() - startTime) / 1000;
      const bytesPerSecond = elapsedSec > 0 ? e.loaded / elapsedSec : 0;
      const progress = Math.round((e.loaded / e.total) * 100);

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? { ...f, progress, speed: bytesPerSecond, status: 'loading' }
            : f,
        ),
      );
    };

    reader.onload = () => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? { ...f, progress: 100, speed: 0, status: 'complete' }
            : f,
        ),
      );
    };

    reader.onerror = () => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? {
                ...f,
                status: 'error',
                error: t('Failed to read file'),
              }
            : f,
        ),
      );
    };

    reader.readAsArrayBuffer(fileItem.file);
  };

  /* ============================== Excel Mapping ============================== */
  const mapExcelRowsToDraftItems = (
    rows: Record<string, any>[],
  ): DraftKeyItem[] => {
    return rows.map((row, index) => {
      const { key, ...languages } = row;

      if (!key || typeof key !== 'string') {
        throw new Error(
          t('Missing or invalid "key" at row {{row}}', {
            row: index + 2,
          }),
        );
      }

      const langCodes = Object.keys(languages).filter(
        (lang) => languages[lang] !== '',
      );

      const item: DraftKeyItem = {
        id: `EXCEL_${key}_${Date.now()}_${index}`,
        keyName: key,
        status: 'Draft',
        languages_summary: langCodes.join(', '),
        lastModified: new Date().toISOString().split('T')[0],
      };

      langCodes.forEach((lang) => {
        item[lang] = languages[lang];
      });

      return item;
    });
  };

  /* ============================== Actions ============================== */
  const handleUpload = async () => {
    const completedFiles = files.filter((f) => f.status === 'complete');
    let allRows: DraftKeyItem[] = [];

    for (const file of completedFiles) {
      try {
        const rawRows = await ExcelClientService.parseFile(file.file);
        const draftRows = mapExcelRowsToDraftItems(rawRows);
        allRows = [...allRows, ...draftRows];
      } catch (err: any) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === file.id
              ? { ...f, status: 'error', error: err.message }
              : f,
          ),
        );
        return;
      }
    }

    onUploadComplete(allRows);
    setFiles([]);
    onClose();
  };

  const handleCancel = () => {
    setFiles([]);
    onClose();
  };

  /* ============================== Render ============================== */
  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="md" fullWidth>
      <DialogTitle fontWeight={600}>{t('Excel Upload')}</DialogTitle>

      <DialogContent>
        <Box
          onClick={() => inputRef.current?.click()}
          onDrop={(e) => {
            e.preventDefault();
            handleSelectFiles(e.dataTransfer.files);
          }}
          onDragOver={(e) => e.preventDefault()}
          sx={{
            border: '2px dashed #cfd8dc',
            borderRadius: 2,
            py: 6,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: '#fafafa',
            mb: 2,
          }}
        >
          <UploadFileIcon sx={{ fontSize: 40, color: COLORS.blueGrey[400] }} />
          <Typography fontWeight={600}>
            {t('Click or drag and drop')}
          </Typography>
          <Typography variant="body2" color={COLORS.blueGrey[700]}>
            {t('XLSX, XLS or CSV (max. 3MB)')}
          </Typography>

          <input
            ref={inputRef}
            type="file"
            hidden
            multiple
            accept=".xlsx,.xls,.csv"
            onChange={(e) => handleSelectFiles(e.target.files)}
          />
        </Box>

        <Stack spacing={0}>
          {files.map((file) => (
            <Box key={file.id}>
              <Box
                display="flex"
                alignItems="flex-start"
                justifyContent="space-between"
                py={1.5}
              >
                <Box display="flex" gap={1.5} flex={1} minWidth={0}>
                  <UploadFileIcon sx={{ color: COLORS.primary.main }} />

                  <Box flex={1} minWidth={0}>
                    <Typography fontSize={14} noWrap>
                      {file.file.name}
                    </Typography>

                    <LinearProgress
                      variant="determinate"
                      value={file.progress}
                      sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
                    />
                  </Box>
                </Box>

                <Box
                  display="flex"
                  alignItems="center"
                  gap={1.5}
                  whiteSpace="nowrap"
                >
                  <Typography
                    sx={{
                      width: 160,
                      textAlign: 'right',
                      fontSize: 13,
                      color: COLORS.blueGrey[700],
                    }}
                  >
                    {`${formatSpeed(file.speed)} ${file.progress}% ${file.status}`}
                  </Typography>

                  <IconButton
                    size="small"
                    onClick={() => removeFile(file.id)}
                    sx={{
                      bgcolor: COLORS.blueGrey[400],
                      color: '#fff',
                      '&:hover': { bgcolor: COLORS.blueGrey[700] },
                      width: 22,
                      height: 22,
                    }}
                  >
                    <CloseIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              </Box>

              <Box sx={{ borderBottom: '1px solid #eee' }} />
            </Box>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleCancel} variant="outlined">
          {t('CANCEL')}
        </Button>
        <Button
          onClick={handleUpload}
          variant="contained"
          disabled={!files.length || files.some((f) => f.status !== 'complete')}
        >
          {t('UPLOAD')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
