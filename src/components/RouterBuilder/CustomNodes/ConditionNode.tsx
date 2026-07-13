'use client';

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
  AltRoute,
  MoreVert,
  ContentCopy,
  Delete,
  CheckCircle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import {
  Box,
  Paper,
  Typography,
  alpha,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  CircularProgress,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useRouterState } from '@/context/RouterContext';
import theme from '@/lib/theme';

const ConditionNode = ({ id, data, selected }: NodeProps) => {
  const { deleteNode, copyNode, isViewMode, nodeConfigs } = useRouterState();
  const branchText = nodeConfigs[id]?.branch_text || '';

  const condition = nodeConfigs[id]?.condition;
  const conditionText = React.useMemo(() => {
    if (!condition || !condition.rules || condition.rules.length === 0)
      return '';

    const opMap: Record<string, string> = {
      equals: '==',
      notEquals: '!=',
      gt: '>',
      lt: '<',
      gte: '>=',
      lte: '<=',
      exists: 'exists',
      notExists: 'notExists',
      empty: 'empty',
      notEmpty: 'notEmpty',
      contains: 'contains',
      notContains: 'notContains',
    };

    return condition.rules
      .map((r: any) => {
        const op = opMap[r.operator] || r.operator;
        const hasValue = !['exists', 'notExists', 'empty', 'notEmpty'].includes(
          r.operator,
        );
        return `${r.field} ${op}${hasValue ? ` ${r.value}` : ''}`;
      })
      .join(` ${condition.logic} `);
  }, [condition]);

  const displayText = branchText || conditionText || '';

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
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
    handleMenuClose();
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copyNode(id);
    handleMenuClose();
  };
  return (
    <Paper
      elevation={selected ? 4 : 1}
      sx={{
        position: 'relative',
        p: 1.5,
        borderRadius: 2,
        minWidth: 180,
        maxWidth: 240,
        minHeight: 85,
        bgcolor: 'white',
        border: '2px solid',
        borderColor: selected ? 'secondary.main' : alpha('#cbd5e1', 0.5),
        boxShadow: selected
          ? `0 0 0 2px ${alpha(theme.palette.secondary.main, 0.2)}, 0 4px 12px ${alpha(theme.palette.secondary.main, 0.1)}`
          : '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: isViewMode ? 'default' : 'grab',
        '&:hover': {
          borderColor: selected ? 'secondary.main' : 'secondary.light',
          boxShadow: selected
            ? `0 0 0 2px ${alpha(theme.palette.secondary.main, 0.2)}, 0 6px 16px ${alpha(theme.palette.secondary.main, 0.15)}`
            : '0 4px 8px rgba(0,0,0,0.1)',
        },
      }}
    >
      {/* Execution Status Indicators */}
      {data.runStatus === 'success' && (
        <CheckCircle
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
          }}
        />
      )}
      {data.runStatus === 'error' && (
        <ErrorIcon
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
              bgcolor: alpha(theme.palette.secondary.main, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'secondary.main',
            }}
          >
            <AltRoute sx={{ fontSize: 18 }} />
          </Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: 'secondary.main',
              textTransform: 'uppercase',
              fontSize: '0.65rem',
              letterSpacing: '0.05em',
              display: 'block',
              mb: 0.25,
            }}
          >
            {t('Condition')}
          </Typography>
        </Box>
        {!isViewMode && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
      <Box sx={{ mt: 1, textAlign: 'left', minHeight: '1.2rem' }}>
        {branchText ? (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: '0.85rem',
              lineHeight: 1.3,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {branchText}
          </Typography>
        ) : (
          conditionText && (
            <Box
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.04),
                border: '1px solid',
                borderColor: alpha(theme.palette.primary.main, 0.1),
                borderRadius: 1,
                px: 0.8,
                py: 0.4,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  color: 'primary.main',
                  fontSize: '0.75rem',
                  lineHeight: 1.2,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  wordBreak: 'break-all',
                }}
              >
                {conditionText}
              </Typography>
            </Box>
          )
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

      {/* True Branch */}
      <Handle
        type="source"
        id="true"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          backgroundColor: '#cbd5e1',
          border: '2px solid white',
          left: '30%',
          bottom: -4,
        }}
      />

      {/* False Branch */}
      <Handle
        type="source"
        id="false"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          backgroundColor: '#cbd5e1',
          border: '2px solid white',
          left: '70%',
          bottom: -4,
        }}
      />
    </Paper>
  );
};

export default memo(ConditionNode);
