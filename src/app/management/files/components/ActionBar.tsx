'use client';

import {
  Button,
  TextField,
  InputAdornment,
  Stack,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import CheckIcon from '@mui/icons-material/Check';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/lib/constants/color';

type Props = {
  onSearch: (val: string) => void;
  onAddGroup?: () => void;
  onDeleteGroup?: () => void;
  onUnGroup?: () => void;
  onAddFile?: () => void;
  filterMode?: string;
  onClickFavorite?: () => void;
  onClickRecent?: () => void;
  disabledAdd: boolean;
  disabledMakeGroup?: boolean;
  onMakeGroup?: () => void;
  mode?: 'main' | 'detail';
  onClickMyUploads?: () => void;
};

export default function ActionBar({
  onSearch,
  onAddGroup,
  onDeleteGroup,
  onUnGroup,
  onAddFile,
  onClickFavorite,
  onClickRecent,
  filterMode,
  disabledAdd,
  disabledMakeGroup = false,
  onMakeGroup,
  mode = 'main',
  onClickMyUploads,
}: Props) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);
  const { t } = useTranslation(); // i18n
  return (
    <>
      {/* Actions */}
      <Stack direction="row" spacing={1.5} alignItems="center">
        <TextField
          placeholder={t('Enter your search term')}
          onChange={(e) => onSearch(e.target.value)}
          size="small"
          sx={{
            width: '320px',
            '& .MuiInputBase-root': {
              fontSize: '14px',
              height: '28px',
            },
            '& input': {
              fontSize: '14px',
            },
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <SearchIcon fontSize="small" sx={{ color: COLORS.grey[300] }} />
              </InputAdornment>
            ),
            sx: {
              fontSize: '14px',
              padding: '0 10px',
            },
          }}
        />

        <Divider
          orientation="vertical"
          flexItem
          sx={{ height: 24, alignSelf: 'center' }}
        />
        {mode === 'detail' && (
          <>
            <Button
              variant="contained"
              color="error"
              size="small"
              onClick={onUnGroup}
              sx={{
                borderRadius: '20px',
                bgcolor: COLORS.error.light,
                color: COLORS.text.primary,
                boxShadow: 'none',
                textTransform: 'none',
                '&:hover': { bgcolor: COLORS.error.states.hover },
              }}
            >
              {t('Ungroup')}
            </Button>
            <Button
              variant="contained"
              color="error"
              size="small"
              onClick={onDeleteGroup}
              sx={{
                borderRadius: '20px',
                bgcolor: COLORS.error.light,
                color: COLORS.text.primary,
                boxShadow: 'none',
                textTransform: 'none',
                '&:hover': { bgcolor: COLORS.error.states.hover },
              }}
            >
              {t('Delete')}
            </Button>
            <Divider
              orientation="vertical"
              flexItem
              sx={{ height: 24, alignSelf: 'center' }}
            />
          </>
        )}

        <Button
          variant="outlined"
          size="small"
          onClick={onClickMyUploads}
          startIcon={
            filterMode === 'myUploads' ? (
              <CheckIcon sx={{ fontSize: 16 }} />
            ) : undefined
          }
          sx={{
            borderRadius: '20px',
            border: '1px solid',
            borderColor:
              filterMode === 'myUploads'
                ? COLORS.primary.main
                : COLORS.blueGrey[100],
            color:
              filterMode === 'myUploads'
                ? COLORS.primary.main
                : COLORS.blueGrey[700],
            textTransform: 'none',
            '&:hover': {
              borderColor: COLORS.primary.main,
            },
          }}
        >
          {t('My uploads')}
        </Button>

        {mode === 'main' && (
          <>
            <Button
              variant="outlined"
              size="small"
              onClick={onClickFavorite}
              startIcon={
                filterMode === 'favorite' ? (
                  <CheckIcon sx={{ fontSize: 16 }} />
                ) : undefined
              }
              sx={{
                borderRadius: '20px',
                border: '1px solid',
                borderColor:
                  filterMode === 'favorite'
                    ? COLORS.primary.main
                    : COLORS.blueGrey[100],
                color:
                  filterMode === 'favorite'
                    ? COLORS.primary.main
                    : COLORS.blueGrey[700],
                textTransform: 'none',
                '&:hover': {
                  borderColor: COLORS.primary.main,
                },
              }}
            >
              {t('Favorite')}
            </Button>
          </>
        )}
        <Button
          variant="outlined"
          size="small"
          onClick={onClickRecent}
          startIcon={
            filterMode === 'recent' ? (
              <CheckIcon sx={{ fontSize: 16 }} />
            ) : undefined
          }
          sx={{
            borderRadius: '20px',
            border: '1px solid',
            borderColor:
              filterMode === 'recent'
                ? COLORS.primary.main
                : COLORS.blueGrey[100],
            color:
              filterMode === 'recent'
                ? COLORS.primary.main
                : COLORS.blueGrey[700],
            textTransform: 'none',
            '&:hover': {
              borderColor: COLORS.primary.main,
            },
          }}
        >
          {t('Recent')}
        </Button>
        {mode === 'main' && (
          <>
            <Divider
              orientation="vertical"
              flexItem
              sx={{ height: 24, alignSelf: 'center' }}
            />

            <Button
              variant="contained"
              size="small"
              sx={{
                borderRadius: '20px',
                bgcolor: '#C1E5FF',
                color: COLORS.blueGrey[700],
                border: '1px solid',
                borderColor: COLORS.blueGrey[100],
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
              }}
              disabled={disabledMakeGroup}
              onClick={onMakeGroup}
            >
              {t('Make a Group')}
            </Button>
          </>
        )}
        <Button
          variant="contained"
          size="small"
          disabled={disabledAdd}
          onClick={handleOpen}
          sx={{
            borderRadius: '20px',
            bgcolor: COLORS.indigo[900],
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            color: COLORS.primary.contrastText,
            border: '1px solid',
            borderColor: COLORS.blueGrey[100],
            '&:hover': COLORS.primary.states.hover,
          }}
        >
          {t('Add')}
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          PaperProps={{
            sx: {
              borderRadius: 2,
              mt: 1,
              boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              minWidth: 160,
            },
          }}
        >
          {/* Add Group */}
          <MenuItem
            onClick={() => {
              handleClose();
              onAddGroup?.();
            }}
            sx={{ py: 1 }}
          >
            <ListItemIcon>
              <FolderOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Group" />
          </MenuItem>

          {/* Add File */}
          <MenuItem
            onClick={() => {
              handleClose();
              onAddFile?.();
            }}
            sx={{ py: 1 }}
          >
            <ListItemIcon>
              <InsertDriveFileOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="File" />
          </MenuItem>
        </Menu>
      </Stack>
    </>
  );
}
