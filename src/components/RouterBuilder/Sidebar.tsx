'use client';

import React from 'react';
import {
  Box,
  Typography,
  InputBase,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Paper,
  alpha,
  IconButton,
  Stack,
  Divider,
  FormControl,
} from '@mui/material';
import {
  Search,
  ChevronRight,
  DragIndicator,
  AltRoute,
  Dns,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import { AppLoadingOverlay } from '../common/AppLoadingOverlay';

import { useRouterState } from '@/context/RouterContext';
import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';

type Props = {
  previewApi?: (apiId: string) => void;
};

const Sidebar = ({ previewApi }: Props) => {
  const setShowMainRightSection = useApiMainStore(
    (s) => s.setShowMainRightSection,
  );
  const {
    isViewMode,
    apis,
    isApiDataLoading,
    // version,
    // setVersion,
    // availableVersions,
  } = useRouterState();
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredApis = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return apis;
    return apis.filter(
      (api) =>
        api.intentName?.toLowerCase().includes(query) ||
        api.endpoint?.toLowerCase().includes(query) ||
        api.category?.toLowerCase().includes(query),
    );
  }, [apis, searchQuery]);

  const categories = React.useMemo(
    () => Array.from(new Set(filteredApis.map((api) => api.category))),
    [filteredApis],
  );

  const onDragStart = (event: React.DragEvent, type: string, data: any) => {
    if (isViewMode) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({ type, data }),
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          p: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          width: '100%',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 800,
              color: 'text.primary',
              lineHeight: 1.2,
            }}
          >
            {t('Router Builder')}
          </Typography>
          {/* <Divider orientation="vertical" flexItem sx={{ mx: 2, my: 1 }} /> */}
          <Box sx={{ display: 'flex', flexDirection: 'column', pr: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box>
                <FormControl
                  variant="standard"
                  size="small"
                  sx={{ minWidth: 80 }}
                >
                  {/* <Select
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        disableUnderline
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: 'primary.main',
                          fontFamily: 'monospace',
                          '& .MuiSelect-select': { py: 0 },
                        }}
                      >
                        {availableVersions.map((v) => (
                          <MenuItem key={v} value={v}>
                            <Typography
                              variant="body2"
                              sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                            >
                              {v}
                            </Typography>
                          </MenuItem>
                        ))}
                      </Select> */}
                </FormControl>
              </Box>
            </Box>
          </Box>
        </Stack>
      </Box>

      {/* Search Area */}
      <Box sx={{ p: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 1.5,
            height: 32,
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            '&:focus-within': {
              borderColor: 'primary.main',
              boxShadow: `0 0 0 2px ${alpha('#2563eb', 0.1)}`,
            },
          }}
        >
          <Search sx={{ fontSize: 16, color: '#94a3b8' }} />
          <InputBase
            placeholder="Search APIs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ ml: 1, flex: 1, fontSize: '0.875rem' }}
          />
        </Paper>
      </Box>

      {/* API List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List sx={{ pt: 1 }}>
          {/* Logic Section */}
          <Box sx={{ mb: 1 }}>
            <ListSubheader
              sx={{
                lineHeight: '24px',
                fontSize: '0.65rem',
                fontWeight: 800,
                color: 'secondary.main',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                pt: 1,
              }}
            >
              <AltRoute sx={{ fontSize: 10 }} />
              {t('Common Logic')}
            </ListSubheader>
            <ListItem
              draggable={!isViewMode}
              onDragStart={(e) =>
                onDragStart(e, 'LOGIC', { name: 'Condition', label: 'IF/ELSE' })
              }
              sx={{
                cursor: isViewMode ? 'default' : 'grab',
                px: 1,
                py: 1,
                mx: 0.5,
                width: 'calc(100% - 8px)',
                borderRadius: 2,
                transition: 'all 0.2s',
                opacity: isViewMode ? 0.5 : 1,
                '&:hover': !isViewMode
                  ? {
                      bgcolor: alpha('#9c27b0', 0.04),
                      '& .grip': { color: 'secondary.main' },
                      '& .chevron': {
                        color: 'secondary.main',
                        transform: 'translateX(2px)',
                      },
                    }
                  : {},
                '&:active': { cursor: isViewMode ? 'default' : 'grabbing' },
              }}
            >
              <ListItemIcon
                sx={{ minWidth: 20, color: 'grey.300' }}
                className="grip"
              >
                <DragIndicator sx={{ fontSize: 16 }} />
              </ListItemIcon>
              <ListItemText
                primary="Condition"
                secondary="Branching logic (IF/ELSE)"
                primaryTypographyProps={{
                  variant: 'body2',
                  sx: {
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '0.8rem',
                  },
                }}
                secondaryTypographyProps={{
                  variant: 'caption',
                  sx: { color: 'text.disabled', fontSize: '0.7rem' },
                }}
              />
              <ChevronRight
                sx={{ fontSize: 14, color: '#cbd5e1', transition: 'all 0.2s' }}
                className="chevron"
              />
            </ListItem>
          </Box>

          {isApiDataLoading ? (
            <AppLoadingOverlay loading={isApiDataLoading} />
          ) : (
            categories.map((category) => (
              <Box key={category} sx={{ mb: 1 }}>
                <ListSubheader
                  sx={{
                    lineHeight: '24px',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    color: 'text.disabled',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    pt: 1,
                  }}
                >
                  <Dns sx={{ fontSize: 10 }} />
                  {category}
                </ListSubheader>
                {filteredApis
                  .filter((api) => api.category === category)
                  .map((api) => (
                    <ListItem
                      key={api.id}
                      draggable={!isViewMode}
                      onDragStart={(e) => onDragStart(e, 'API', api)}
                      sx={{
                        cursor: isViewMode ? 'default' : 'grab',
                        px: 1,
                        py: 1,
                        mx: 0.5,
                        width: 'calc(100% - 8px)',
                        borderRadius: 2,
                        transition: 'all 0.2s',
                        opacity: isViewMode ? 0.5 : 1,
                        '&:hover': !isViewMode
                          ? {
                              bgcolor: alpha('#2563eb', 0.04),
                              '& .grip': { color: 'primary.main' },
                              '& .chevron': {
                                color: 'primary.main',
                                transform: 'translateX(2px)',
                              },
                            }
                          : {},
                        '&:active': {
                          cursor: isViewMode ? 'default' : 'grabbing',
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{ minWidth: 20, color: 'grey.300' }}
                        className="grip"
                      >
                        <DragIndicator sx={{ fontSize: 16 }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={api.intentName}
                        secondary={api.endpoint}
                        primaryTypographyProps={{
                          variant: 'body2',
                          sx: {
                            fontWeight: 600,
                            color: 'text.primary',
                            fontSize: '0.8rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                        }}
                        secondaryTypographyProps={{
                          variant: 'caption',
                          sx: {
                            color: 'text.disabled',
                            fontSize: '0.7rem',
                            display: 'block',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                        }}
                      />
                      <IconButton
                        aria-label="open-detail-pannel"
                        onClick={() => {
                          if (previewApi) {
                            previewApi(api.id);
                          }
                          setShowMainRightSection(true);
                        }}
                      >
                        <ChevronRight
                          sx={{
                            fontSize: 14,
                            color: '#cbd5e1',
                            transition: 'all 0.2s',
                          }}
                          className="chevron"
                        />
                      </IconButton>
                    </ListItem>
                  ))}
              </Box>
            ))
          )}
        </List>
      </Box>
    </Box>
  );
};

export default Sidebar;
