'use client';

import React, { useState } from 'react';
import {
  Box,
  Card,
  Typography,
  IconButton,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Stack,
  Checkbox,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FolderIcon from '@mui/icons-material/Folder';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined';
import { useTranslation } from 'react-i18next';

import StatusChip from './StatusChip';

import { COLORS } from '@/lib/constants/color';
import { OriginalFileGroup } from '@/lib/types/document';

type Props = {
  groups: OriginalFileGroup[];
  total: number;
  tabActive: string;
  selectedIds?: string[];
  isGroupingMode?: boolean;
  onToggleSelect?: (id: string, checked: boolean) => void;
  onGroupClick: (group: OriginalFileGroup) => void;
  onUngroupClick?: (group: OriginalFileGroup) => void;
  onViewMore: () => void;
  onToggleFavorite?: (grpId: string) => void;
  onDeleteGroup?: (grpId: string) => void;
  onDropFileToGroup?: (
    fileIds: string[],
    grpId: string,
    grpName: string,
  ) => void;
  onCopyGroup?: (group: OriginalFileGroup) => void;
  onDownloadGroup?: (group: OriginalFileGroup) => void;
  onRenameGroup?: (group: OriginalFileGroup) => void;
};

export default function GroupCardSection({
  groups,
  total,
  tabActive,
  selectedIds = [],
  isGroupingMode = false,
  onToggleSelect = () => {},
  onGroupClick,
  onUngroupClick,
  onViewMore,
  onToggleFavorite,
  onDeleteGroup,
  onDropFileToGroup,
  onCopyGroup,
  onDownloadGroup,
  onRenameGroup,
}: Props) {
  // State for menu anchor element
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // State for currently selected group (for menu actions)
  const [selectedGroup, setSelectedGroup] = useState<OriginalFileGroup | null>(
    null,
  );
  // State for drag and drop target highlighting
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Check if current tab is 'chunking'
  const isChunkingMode = tabActive === 'chunking';
  const { t } = useTranslation(); // i18n

  // --- MENU HANDLERS ---
  // Opens the action menu for a specific group
  const handleOpenMenu = (
    event: React.MouseEvent<HTMLElement>,
    group: OriginalFileGroup,
  ) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedGroup(group);
  };

  // Closes the action menu
  const handleCloseMenu = () => {
    setAnchorEl(null);
    // Delay clearing selected group to avoid UI glitches during closing animation
    setTimeout(() => setSelectedGroup(null), 200);
  };

  // --- DRAG & DROP HANDLERS ---
  // Handles drag over event for drop targets
  const handleDragOver = (e: React.DragEvent, grpId: string) => {
    e.preventDefault();
    // Only allow drop if dragging file IDs or JSON data
    if (
      e.dataTransfer.types.includes('application/x-file-id') ||
      e.dataTransfer.types.includes('application/json')
    ) {
      setDragOverId(grpId);
      e.dataTransfer.dropEffect = 'move';
    }
  };

  // Handles drag leave event
  const handleDragLeave = () => {
    setDragOverId(null);
  };

  // Handles drop event to move files to a group
  const handleDrop = (e: React.DragEvent, targetGroup: OriginalFileGroup) => {
    e.preventDefault();
    setDragOverId(null);
    const jsonData = e.dataTransfer.getData('application/json');
    let fileIds: string[] = [];

    // Attempt to parse JSON data for file IDs
    if (jsonData) {
      try {
        fileIds = JSON.parse(jsonData).fileIds || [];
      } catch {
        /* empty */
      }
    }

    // Fallback to single file ID if JSON parsing fails or is empty
    if (fileIds.length === 0) {
      const fid = e.dataTransfer.getData('application/x-file-id');
      if (fid) fileIds = [fid];
    }

    // Trigger drop callback if valid file IDs exist
    if (onDropFileToGroup && fileIds.length > 0) {
      onDropFileToGroup(fileIds, targetGroup.grpId, targetGroup.grpName);
    }
  };

  return (
    <Box>
      {/* --- EMPTY STATE --- */}
      {groups.length === 0 ? (
        <Box
          sx={{
            py: 8,
            display: 'flex',
            height: '200px',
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
          {t('No Groups')}
        </Box>
      ) : (
        /* --- GROUP GRID --- */
        <Box
          display="grid"
          gridTemplateColumns={{
            xs: '1fr',
            sm: '1fr 1fr',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          }}
          gap={2}
        >
          {groups.length > 0 &&
            groups.map((g) => {
              const isDragTarget = dragOverId === g.grpId;
              return (
                <Card
                  onDragOver={(e) => handleDragOver(e, g.grpId)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, g)}
                  key={g.grpId}
                  onClick={(e) => {
                    // Prevent navigation or action if in chunking or grouping mode
                    if (isChunkingMode || isGroupingMode) return;
                    onGroupClick(g);
                  }}
                  variant="outlined"
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    p: 1,
                    borderRadius: 3,
                    borderColor: isDragTarget
                      ? COLORS.indigo[800]
                      : COLORS.blueGrey[100],
                    borderWidth: isDragTarget ? 2 : 1,
                    borderStyle: isDragTarget ? 'dashed' : 'solid',
                    bgcolor: isDragTarget
                      ? COLORS.blueGrey[300]
                      : COLORS.blueGrey[100],
                    // Disable pointer cursor if interaction is disabled (chunking/grouping mode)
                    cursor:
                      isChunkingMode || isGroupingMode ? 'default' : 'pointer',
                    // Dim card slightly in grouping mode to indicate disabled state
                    opacity: isGroupingMode ? 0.5 : 1,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: COLORS.primary.main,
                      // Show shadow only if interaction is enabled
                      boxShadow:
                        isChunkingMode || isGroupingMode
                          ? 'none'
                          : '0 4px 12px rgba(0,0,0,0.08)',
                    },
                  }}
                >
                  {/* --- DRAG OVERLAY --- */}
                  {isDragTarget && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        zIndex: 99,
                        bgcolor: 'rgba(255,255,255,0.85)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 3,
                        opacity: 0.8,
                      }}
                    >
                      <Stack
                        alignItems="center"
                        color={COLORS.primary.main}
                        spacing={0.3}
                      >
                        <DriveFileMoveIcon sx={{ fontSize: 40 }} />
                        <Typography fontWeight={600} fontSize={14}>
                          {t('Drop to move')}
                        </Typography>
                      </Stack>
                    </Box>
                  )}

                  {/* --- CARD CONTENT --- */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    {/* Left: Icon & Name */}
                    <Box display="flex" alignItems="center" gap={2}>
                      <FolderIcon
                        sx={{
                          color: COLORS.indigo[900],
                          fontSize: 48,
                          flexShrink: 0,
                        }}
                      />

                      <Box
                        display="flex"
                        flexDirection="column"
                        alignItems="flex-start"
                        gap={0.5}
                      >
                        <StatusChip status={g.status || 'New'} />
                        <Typography
                          fontWeight={600}
                          color={COLORS.text.primary}
                          noWrap
                          title={g.grpName}
                          sx={{ maxWidth: '200px', lineHeight: 1.2 }}
                        >
                          {g.grpName}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Right: Actions or Checkbox */}
                    {tabActive === 'chunking' && g.status === 'New' ? (
                      // Show Checkbox in Chunking Mode
                      <Checkbox
                        checked={selectedIds?.includes(g.grpId)}
                        onChange={(e) => {
                          onToggleSelect?.(g.grpId, e.target.checked);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        icon={<CheckCircleIcon />}
                        checkedIcon={<CheckCircleIcon />}
                        sx={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          zIndex: 20,
                          p: 0,
                          borderRadius: '50%',
                          bgcolor: 'white',
                          color: COLORS.blueGrey[100],
                          opacity: 0.7,
                          '&.Mui-checked': {
                            color: COLORS.indigo[900],
                            opacity: 1,
                          },
                          '& .MuiSvgIcon-root': {
                            fontSize: 30,
                          },
                          '&:hover': {
                            bgcolor: 'white',
                          },
                        }}
                      />
                    ) : (
                      // Show Action Buttons (Favorite/Menu) in Normal Mode (Hidden in Grouping Mode)
                      !isGroupingMode && (
                        <Box display="flex">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite?.(g.grpId);
                            }}
                            sx={{ p: 0.5 }}
                          >
                            {g.favorite ? (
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
                            sx={{ p: 0.5 }}
                            onClick={(e) => handleOpenMenu(e, g)}
                          >
                            <MoreVertIcon
                              sx={{ fontSize: 20, color: COLORS.blueGrey[400] }}
                            />
                          </IconButton>
                        </Box>
                      )
                    )}
                  </Box>
                </Card>
              );
            })}
        </Box>
      )}

      {/* --- VIEW MORE BUTTON --- */}
      {groups.length > 0 && total > groups.length && (
        <Box sx={{ textAlign: 'center', marginTop: '20px' }}>
          <Button
            size="small"
            onClick={onViewMore}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              color: '#334155',
              backgroundColor: '#ffffff',
              borderRadius: '9999px',
              border: '1px solid #CBD5E1',
              px: 2.5,
              py: 0.7,
              fontSize: '14px',
              transition: '0.15s ease',

              '&:hover': {
                backgroundColor: '#F8FAFC',
                borderColor: '#94A3B8',
              },
            }}
          >
            {t('View More')}
          </Button>
        </Box>
      )}

      {/* --- CONTEXT MENU --- */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          sx: {
            minWidth: 160,
            borderRadius: 2,
            mt: 0.5,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem
          onClick={() => {
            if (selectedGroup) onRenameGroup?.(selectedGroup);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <DriveFileRenameOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Rename')}</ListItemText>
        </MenuItem>

        {/* <MenuItem
          onClick={() => {
            if (selectedGroup) onCopyGroup?.(selectedGroup);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <ContentCopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Copy</ListItemText>
        </MenuItem> */}

        <MenuItem
          onClick={() => {
            if (selectedGroup) onDownloadGroup?.(selectedGroup);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <DownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Download')}</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            if (selectedGroup) onUngroupClick?.(selectedGroup);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <FolderOffOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t('Ungroup')}</ListItemText>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            if (selectedGroup) onDeleteGroup?.(selectedGroup.grpId);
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
