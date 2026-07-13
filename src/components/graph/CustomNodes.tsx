import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Box, Typography, alpha } from '@mui/material';

export type BusinessNodeData = {
  label: string;
  code: string;
  stream: string;
  type: string;
  statusColor?: string;
  nodeBgColor?: string;
  nodeBorder?: string;
  nodeColor?: string;
};

export type BusinessNode = Node<BusinessNodeData>;

const BusinessNodeComponent = ({ data, selected }: NodeProps<BusinessNode>) => {
  const statusColor = data.statusColor || '#3b82f6';
  return (
    <Box
      sx={{
        px: 1,
        py: 0.5,
        borderRadius: '12px',
        bgcolor: data.nodeBgColor,
        borderColor: selected ? statusColor : alpha(statusColor, 0.1),
        border: data.nodeBorder || '2px solid',
        boxShadow: selected
          ? `0 0 0 4px ${alpha(statusColor, 0.1)}, 0 4px 12px rgba(0,0,0,0.05)`
          : '0 4px 12px rgba(0,0,0,0.05)',
        minWidth: 160,
        position: 'relative',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          borderColor: statusColor,
          transform: 'translateY(-2px)',
          boxShadow: `0 6px 16px ${alpha(statusColor, 0.15)}`,
        },
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: data.nodeBgColor,
          width: 8,
          height: 8,
          border: '2px solid white',
        }}
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          mb: 0.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: data.nodeColor || 'text.secondary',
            fontSize: '0.65rem',
            fontStyle: data.type === 'rule' ? 'italic' : 'normal',
            fontWeight: 500,
            letterSpacing: '0.025em',
            whiteSpace: 'pre-line',
            textAlign: 'center',
          }}
        >
          {data.label}
        </Typography>
      </Box>

      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
          color: data.nodeColor || '#1e293b',
          textAlign: 'center',
          fontSize: '1.25rem',
        }}
      >
        {data.code}
      </Typography>

      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: data.nodeBgColor,
          width: 8,
          height: 8,
          border: '2px solid white',
        }}
      />
    </Box>
  );
};

export default memo(BusinessNodeComponent);
