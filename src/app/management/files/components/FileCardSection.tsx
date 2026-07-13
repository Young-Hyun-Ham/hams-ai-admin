'use client';

import { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Card,
  CardContent,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Checkbox,
} from '@mui/material';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';

// --- ICONS ---
import MoreVertIcon from '@mui/icons-material/MoreVert';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined';

// Specific File Type Icons
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import CodeIcon from '@mui/icons-material/Code';
import TableChartIcon from '@mui/icons-material/TableChart'; // Excel
import SlideshowIcon from '@mui/icons-material/Slideshow'; // PPT

import StatusChip from './StatusChip';

import { COLORS } from '@/lib/constants/color';
import { OriginalDocumentFile } from '@/lib/types/document';

interface FileCardProps {
  files: OriginalDocumentFile[];
  total: number;
  onViewMore?: () => void;
  mode?: 'main' | 'detail';
  onToggleFavorite?: (fileId: string) => void;
  onClick?: (file: OriginalDocumentFile) => void;

  /** Group select mode */
  grouping?: boolean;
  orderedFiles?: string[];
  onSelectOrder?: (fileId: string) => void;
  onDeleteFile?: (file: OriginalDocumentFile) => void;
  onDownloadFile?: (fileId: string, fileName: string) => void;
  onRenameFile?: (file: OriginalDocumentFile) => void;
  onCopyFile?: (file: OriginalDocumentFile) => void;
  onUngroupFile?: (file: OriginalDocumentFile) => void; // Added for detail page

  tabActive?: string;
  selectedIds?: string[];
  onToggleSelect?: (id: string, checked: boolean) => void;
}

export default function FileCard({
  files,
  total,
  onViewMore,
  mode = 'main',
  onClick,
  onToggleFavorite,
  grouping = false,
  orderedFiles = [],
  onSelectOrder,
  onDeleteFile,
  onDownloadFile,
  onRenameFile,
  onCopyFile,
  onUngroupFile,
  tabActive,
  selectedIds,
  onToggleSelect,
}: FileCardProps) {
  // --- STATE MENU ---
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedFile, setSelectedFile] = useState<OriginalDocumentFile | null>(
    null,
  );
  const isChunkingMode = tabActive === 'chunking';
  const { t } = useTranslation(); // i18n

  const handleOpenMenu = (e: React.MouseEvent, file: OriginalDocumentFile) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget as HTMLElement);
    setSelectedFile(file);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setTimeout(() => setSelectedFile(null), 200);
  };

  // --- LOGIC DRAG START ---
  const handleDragStart = (e: React.DragEvent, file: OriginalDocumentFile) => {
    e.stopPropagation();
    const isSelectedInGroup = orderedFiles.includes(file.fileId);
    let filesToMove: string[] = [];

    if (grouping && isSelectedInGroup) {
      filesToMove = orderedFiles;
    } else {
      filesToMove = [file.fileId];
    }
    const payload = JSON.stringify({ fileIds: filesToMove });
    e.dataTransfer.setData('application/json', payload);
    e.dataTransfer.setData('application/x-file-id', file.fileId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const renderFileIcon = (tpCd?: string) => {
    const type = tpCd ? tpCd.toUpperCase() : 'OTHERS';
    const ICON_SIZE = 32;
    const renderImg = (src: string, alt: string) => (
      <Box
        sx={{
          width: ICON_SIZE,
          height: ICON_SIZE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Image
          src={src}
          alt={alt}
          width={ICON_SIZE}
          height={ICON_SIZE}
          style={{ objectFit: 'contain' }}
        />
      </Box>
    );

    switch (type) {
      case 'PDF':
        return renderImg('/images/icons/file_pdf.png', 'PDF Icon');
      case 'PNG':
      case 'JPG':
      case 'JPEG':
        return renderImg('/images/icons/file_png.png', 'Image Icon');
      case 'DIV':
      case 'HTM':
      case 'HTML':
        return renderImg('/images/icons/file_html.png', 'HTML Icon');
      case 'DB':
        return (
          <InsertDriveFileIcon sx={{ fontSize: ICON_SIZE, color: '#9C27B0' }} />
        );
      case 'TXT':
        return (
          <InsertDriveFileIcon sx={{ fontSize: ICON_SIZE, color: '#9E9E9E' }} />
        );
      default:
        return (
          <InsertDriveFileIcon sx={{ fontSize: ICON_SIZE, color: '#607D8B' }} />
        );
    }
  };

  // --- RENDER THUMBNAIL AREA ---
  const renderThumbnail = (file: OriginalDocumentFile) => {
    const type = file.docTpCd?.toUpperCase() || '';
    const isImage = [
      'PNG',
      'JPG',
      'JPEG',
      'GIF',
      'SVG',
      'WEBP',
      'BMP',
    ].includes(type);
    if (isImage && file.thumbNail) {
      return (
        <Box
          component="img"
          src={file.thumbNail}
          alt={file.fileName}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '8px',
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      );
    }

    let Icon = InsertDriveFileIcon;
    let iconColor = '#9CA3AF';

    switch (type) {
      case 'PDF':
        Icon = PictureAsPdfIcon;
        iconColor = '#F44336';
        break;
      case 'DOC':
      case 'DOCX':
        Icon = DescriptionIcon;
        iconColor = '#2196F3';
        break;
      case 'XLS':
      case 'XLSX':
      case 'CSV':
        Icon = TableChartIcon;
        iconColor = '#4CAF50';
        break;
      case 'PPT':
      case 'PPTX':
        Icon = SlideshowIcon;
        iconColor = '#FF9800';
        break;
      case 'HTML':
      case 'JS':
      case 'TS':
      case 'JSON':
      case 'XML':
        Icon = CodeIcon;
        iconColor = '#FFC107';
        break;
      case 'PNG':
      case 'JPG':
      case 'JPEG':
      case 'GIF':
      case 'SVG':
        Icon = ImageIcon;
        iconColor = '#9C27B0';
        break;
      default:
        break;
    }

    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        height="100%"
      >
        <Icon sx={{ fontSize: 40, color: iconColor, mb: 0.5 }} />
        <Typography
          variant="caption"
          sx={{ color: COLORS.text.primary, fontWeight: 600, fontSize: '10px' }}
        >
          {type || 'FILE'}
        </Typography>
      </Box>
    );
  };

  return (
    <Box
      display="flex"
      flexWrap="wrap"
      gap={2}
      sx={{ justifyContent: 'flex-start', overflowY: 'auto' }}
    >
      {/* No Files */}
      {files.length === 0 && (
        <Box
          sx={{
            width: '100%',
            height: '285px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            bgcolor: COLORS.grey[100],
            borderRadius: 2,
            border: '1px dashed #CCC',
            color: COLORS.blueGrey[400],
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          {t('No Files')}
        </Box>
      )}

      {/* LIST FILES */}
      {files.length > 0 &&
        files.map((file) => {
          const showCheckbox =
            (tabActive === 'chunking' && file.status === 'New') || grouping;
          return (
            <Box
              key={file.fileId}
              sx={{ width: 'calc((100% - 48px) / 4)', flexShrink: 0 }}
            >
              <Card
                onClick={() => {
                  if (isChunkingMode) return;
                  if (grouping) {
                    onSelectOrder?.(file.fileId);
                  } else {
                    onClick?.(file);
                  }
                }}
                sx={{
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  boxShadow: 'none',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: COLORS.primary.main,
                    boxShadow: isChunkingMode
                      ? 'none'
                      : '0 4px 12px rgba(0,0,0,0.08)',
                  },
                  position: 'relative',
                }}
              >
                <CardContent>
                  {/* ================= HEADER ================= */}
                  {mode === 'main' && (
                    <Box
                      draggable={!grouping}
                      onDragStart={(e) => {
                        if (grouping) return;
                        handleDragStart(e, file);
                      }}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 1,
                        cursor: grouping ? 'pointer' : 'grab',
                        '&:active': {
                          cursor: isChunkingMode ? 'default' : 'grabbing',
                          opacity: isChunkingMode ? 1 : 0.5,
                        },
                      }}
                    >
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {renderFileIcon(file.docTpCd)}
                        <StatusChip status={file.status || ''} />
                      </Box>

                      {showCheckbox ? (
                        <Checkbox
                          checked={selectedIds?.includes(file.fileId)}
                          onChange={(e) => {
                            onToggleSelect?.(file.fileId, e.target.checked);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          icon={<CheckCircleIcon />}
                          checkedIcon={<CheckCircleIcon />}
                          sx={{
                            p: 0,
                            borderRadius: '50%',
                            bgcolor: 'white',
                            color: COLORS.blueGrey[100],
                            '&.Mui-checked': { color: COLORS.indigo[900] },
                            '& .MuiSvgIcon-root': { fontSize: 30 },
                            '&:hover': { bgcolor: 'white' },
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite?.(file.fileId);
                            }}
                          >
                            {file.favorite ? (
                              <StarIcon
                                fontSize="small"
                                sx={{ color: COLORS.indigo[900] }}
                              />
                            ) : (
                              <StarBorderIcon
                                fontSize="small"
                                sx={{ color: COLORS.blueGrey[400] }}
                              />
                            )}
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenMenu(e, file)}
                          >
                            <MoreVertIcon
                              fontSize="small"
                              sx={{ color: COLORS.blueGrey[400] }}
                            />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* ================= BODY ================= */}
                  {mode === 'main' ? (
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <StatusChip status={file.tCd || ''} />

                      <Typography
                        variant="subtitle2"
                        title={file.fileName}
                        sx={{
                          fontWeight: 700,
                          fontSize: '14px',
                          color: COLORS.text.primary,
                          mb: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {file.fileName}
                      </Typography>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      {renderFileIcon(file.docTpCd)}
                      <StatusChip status={file.tCd || ''} />

                      <Typography
                        variant="subtitle2"
                        title={file.fileName}
                        sx={{
                          fontWeight: 700,
                          fontSize: '14px',
                          color: COLORS.text.primary,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          flex: 1,
                        }}
                      >
                        {file.fileName}
                      </Typography>
                      {showCheckbox ? (
                        <Checkbox
                          checked={selectedIds?.includes(file.fileId)}
                          onChange={(e) => {
                            onToggleSelect?.(file.fileId, e.target.checked);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          icon={<CheckCircleIcon />}
                          checkedIcon={<CheckCircleIcon />}
                          sx={{
                            p: 0,
                            borderRadius: '50%',
                            bgcolor: 'white',
                            color: COLORS.blueGrey[100],
                            '&.Mui-checked': { color: COLORS.indigo[900] },
                            '& .MuiSvgIcon-root': { fontSize: 30 },
                            '&:hover': { bgcolor: 'white' },
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenMenu(e, file)}
                          >
                            <MoreVertIcon
                              fontSize="small"
                              sx={{ color: COLORS.blueGrey[400] }}
                            />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* ============ THUMBNAIL ============ */}
                  <Box
                    sx={{
                      width: '100%',
                      height: '100px',
                      bgcolor: COLORS.blueGrey[50],
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 1,
                      border: '1px solid #F3F4F6',
                      overflow: 'hidden',
                      position: 'relative',
                      '&:hover': { cursor: 'default' },
                    }}
                  >
                    {renderThumbnail(file)}
                  </Box>

                  {/* ============ FOOTER ============ */}
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: COLORS.text.primary, fontWeight: 500 }}
                    >
                      {file.owner || 'Unknown'}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{ color: COLORS.blueGrey[400] }}
                    >
                      {file.creDate ? file.creDate.split('T')[0] : ''}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          );
        })}

      {/* View More button */}
      {files.length > 0 && total > files.length && (
        <Box sx={{ width: '100%', textAlign: 'center', marginTop: '20px' }}>
          <Button
            size="small"
            onClick={onViewMore}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              color: COLORS.text.primary,
              backgroundColor: COLORS.common,
              borderRadius: '9999px',
              border: '1px solid #CBD5E1',
              px: 2.5,
              py: 0.7,
              fontSize: '14px',
              transition: '0.15s ease',
              '&:hover': {
                backgroundColor: '#F8FAFC',
                borderColor: COLORS.blueGrey[400],
              },
            }}
          >
            {t('View More')}
          </Button>
        </Box>
      )}

      {/* MENU */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem
          onClick={() => {
            if (selectedFile) onRenameFile?.(selectedFile);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <DriveFileRenameOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Rename')}</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            if (selectedFile) onCopyFile?.(selectedFile);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <ContentCopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Copy')}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedFile)
              onDownloadFile?.(selectedFile.fileId, selectedFile.fileName);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <DownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Download')}</ListItemText>
        </MenuItem>

        {onUngroupFile && (
          <MenuItem
            onClick={() => {
              if (selectedFile) onUngroupFile(selectedFile);
              handleCloseMenu();
            }}
          >
            <ListItemIcon>
              <FolderOffOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t('Ungroup')}</ListItemText>
          </MenuItem>
        )}

        <Divider />

        <MenuItem
          onClick={() => {
            if (selectedFile) onDeleteFile?.(selectedFile);
            handleCloseMenu();
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>{t('Delete')}</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
}
