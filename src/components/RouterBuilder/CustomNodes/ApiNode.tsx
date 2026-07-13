'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
  Dns,
  MoreVert,
  ContentCopy,
  Delete,
  PlayArrow,
  Warning,
  CheckCircle,
  Error as ErrorIcon,
  Security,
} from '@mui/icons-material';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  alpha,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  CircularProgress,
  Chip,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useRouterState } from '@/context/RouterContext';

const getMethodStyles = (method: string) => {
  const icon = <Dns sx={{ fontSize: 18 }} color="inherit" />;
  const primaryBlue = '#2563eb';
  const primaryBg = alpha(primaryBlue, 0.08);

  switch (method?.toUpperCase()) {
    case 'GET':
      return {
        color: primaryBlue,
        icon,
        bg: primaryBg,
        methodColor: '#10b981',
      };
    case 'POST':
      return {
        color: primaryBlue,
        icon,
        bg: primaryBg,
        methodColor: '#2563eb',
      };
    case 'PUT':
    case 'PATCH':
      return {
        color: primaryBlue,
        icon,
        bg: primaryBg,
        methodColor: '#f59e0b',
      };
    case 'DELETE':
      return {
        color: primaryBlue,
        icon,
        bg: primaryBg,
        methodColor: '#ef4444',
      };
    default:
      return {
        color: primaryBlue,
        icon,
        bg: primaryBg,
        methodColor: '#64748b',
      };
  }
};

const ApiNode = ({ id, data, selected }: NodeProps) => {
  const {
    deleteNode,
    copyNode,
    runNode,
    updateNodeData,
    isViewMode,
    nodeConfigs,
    apis,
    allStepResults,
    setLastRunResult,
    setIsRunResultModalOpen,
  } = useRouterState();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const config = nodeConfigs[id];
  const continue_on_error = config?.continue_on_error === true;
  const isEnabled = data.enabled !== false;

  // Fallbacks
  const apiDetails = apis.find((a: any) => a.id === data.id);
  const validationScenarios = apiDetails?.validationScenarios || [];
  const method = data.method || apiDetails?.method || 'GET';
  const styles = getMethodStyles(method);
  const { t } = useTranslation();

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copyNode(id);
  };

  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    updateNodeData(id, { enabled: e.target.checked });
  };

  const handleStatusIconClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = allStepResults[id];
    if (result) {
      setLastRunResult({
        nodeName: result.stepName,
        status: result.status,
        timestamp: new Date().toLocaleTimeString(),
        data: {
          message:
            result.error ||
            `Step ${result.stepOrder} completed with ${result.status}`,
          duration: result.durationMs,
          responseSize: result.responseSize,
          response: result.response,
        },
      });
      setIsRunResultModalOpen(true);
    }
  };

  return (
    <Paper
      elevation={selected ? 4 : 1}
      sx={{
        position: 'relative',
        px: 2,
        py: 1.5,
        borderRadius: '8px',
        bgcolor: 'white',
        border: '2px solid',
        borderColor: selected ? 'primary.main' : '#e2e8f0',
        transition: 'all 0.2s ease-in-out',
        minWidth: 220,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        opacity: isEnabled ? 1 : 0.6,
        boxShadow: selected
          ? '0 4px 12px rgba(37, 99, 235, 0.15)'
          : '0 1px 3px rgba(0,0,0,0.05)',
        '&:hover': {
          borderColor: 'primary.light',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        },
      }}
    >
      {/* Execution Status Indicators */}
      {data.runStatus === 'success' && (
        <CheckCircle
          onClick={handleStatusIconClick}
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            color: '#10b981',
            bgcolor: 'white',
            borderRadius: '50%',
            fontSize: 24,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10,
            cursor: 'pointer',
            '&:hover': {
              transform: 'scale(1.1)',
              color: '#059669',
            },
            transition: 'all 0.2s',
          }}
        />
      )}
      {data.runStatus === 'error' && (
        <ErrorIcon
          onClick={handleStatusIconClick}
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            color: '#ef4444',
            bgcolor: 'white',
            borderRadius: '50%',
            fontSize: 24,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10,
            cursor: 'pointer',
            '&:hover': {
              transform: 'scale(1.1)',
              color: '#dc2626',
            },
            transition: 'all 0.2s',
          }}
        />
      )}
      {data.runStatus === 'running' && (
        <Box
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            bgcolor: 'white',
            borderRadius: '50%',
            p: 0.5,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            display: 'flex',
            zIndex: 10,
          }}
        >
          <CircularProgress size={16} thickness={5} />
        </Box>
      )}
      {/* Top Row: Icon & Menu */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '6px',
              bgcolor: alpha(styles.color, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: styles.color,
            }}
          >
            <Dns sx={{ fontSize: 18 }} />
          </Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: styles.methodColor,
              textTransform: 'uppercase',
              fontSize: '0.65rem',
              letterSpacing: '0.05em',
              display: 'block',
              mb: 0.25,
            }}
          >
            {method} {t('API')}
          </Typography>
        </Box>

        {!isViewMode && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {continue_on_error && (
              <Tooltip title={t('Continue on Error enabled')}>
                <Warning
                  sx={{ fontSize: 14, color: 'warning.main', mr: 0.5 }}
                />
              </Tooltip>
            )}
            {validationScenarios.length > 0 && (
              <Tooltip
                title={
                  <Box sx={{ p: 1.5 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 600,
                        mb: 1,
                        color: 'warning.light',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                    >
                      <Security sx={{ fontSize: 16 }} />{' '}
                      {t('Validation Scenarios')}
                    </Typography>
                    <Box
                      sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
                    >
                      {validationScenarios.map((scenario) => (
                        <Paper
                          key={scenario.scenarioId}
                          elevation={0}
                          sx={{
                            p: 1,
                            bgcolor: 'grey.50',
                            border: '1px solid',
                            borderColor: 'grey.200',
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: 'text.primary' }}
                          >
                            {scenario.scenarioName}
                          </Typography>
                          <Box
                            sx={{
                              mt: 0.5,
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 0.5,
                            }}
                          >
                            {/* <Chip
                                  size="small"
                                  label={`If ${scenario.triggerField} = ${scenario.triggerValue}`}
                                  sx={{ height: 20, fontSize: '0.65rem' }}
                                  color="info"
                                  variant="outlined"
                                /> */}
                            {scenario.conditionalFields.map((f, i) => (
                              <Chip
                                key={i}
                                size="small"
                                label={`${f.fieldId}`}
                                sx={{ height: 20, fontSize: '0.65rem' }}
                                color={f.mandatory ? 'warning' : 'default'}
                                variant="outlined"
                              />
                            ))}
                          </Box>
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              mt: 1,
                              color: 'text.secondary',
                              fontStyle: 'italic',
                              lineHeight: 1.2,
                            }}
                          >
                            {scenario.mandatoryPolicy}
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                }
                slotProps={{
                  tooltip: {
                    sx: {
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      boxShadow: 4,
                      border: '1px solid',
                      borderColor: 'divider',
                      p: 0,
                      maxWidth: 350,
                    },
                  },
                }}
              >
                <Security
                  sx={{
                    fontSize: 16,
                    color: config?.is_validation_step
                      ? 'warning.light'
                      : 'text.disabled',
                    mr: 0.5,
                    cursor: 'help',
                  }}
                />
              </Tooltip>
            )}
            <IconButton
              size="small"
              onClick={handleMenuClick}
              sx={{ color: 'text.secondary', p: 0.5 }}
            >
              <MoreVert sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}
      </Box>

      {/* Content Section */}
      <Box sx={{ textAlign: 'left', mt: 0.5 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            fontSize: '0.9rem',
            lineHeight: 1.3,
            mb: 0.5,
          }}
        >
          {data.label}
        </Typography>
        {data.description && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              fontSize: '0.75rem',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.4,
            }}
          >
            {data.description}
          </Typography>
        )}
      </Box>
      {/* Hidden Menu */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          elevation: 3,
          sx: { borderRadius: 1.5, minWidth: 160 },
        }}
      >
        <MenuItem onClick={handleCopy}>
          <ListItemIcon>
            <ContentCopy fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Duplicate"
            primaryTypographyProps={{ variant: 'body2' }}
          />
        </MenuItem>
        <Divider sx={{ my: 1 }} />
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText
            primary="Remove"
            primaryTypographyProps={{ variant: 'body2' }}
          />
        </MenuItem>
      </Menu>
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 8,
          height: 8,
          backgroundColor: '#cbd5e1',
          border: '2px solid white',
          top: -4,
        }}
      />

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          backgroundColor: '#cbd5e1',
          border: '2px solid white',
          bottom: -4,
        }}
      />
    </Paper>
  );
};

export default memo(ApiNode);
