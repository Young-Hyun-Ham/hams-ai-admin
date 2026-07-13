'use client';

import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
} from 'reactflow';
import { Box, Typography, IconButton } from '@mui/material';
import { Add } from '@mui/icons-material';

export default function CircleLabelEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  label,
  sourceHandleId,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 0,
  });

  // Derive label from sourceHandleId if not explicitly provided
  // This is a fail-safe for existing edges
  const effectiveLabel =
    label ||
    (sourceHandleId === 'true'
      ? 'TRUE'
      : sourceHandleId === 'false'
        ? 'FALSE'
        : undefined);

  const isTrue = effectiveLabel?.toString().toUpperCase() === 'TRUE';
  const isFalse = effectiveLabel?.toString().toUpperCase() === 'FALSE';

  const textColor = isTrue ? '#10b981' : isFalse ? '#ef4444' : '#64748b';

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: '#cbd5e1',
          strokeWidth: 2,
        }}
      />
      <EdgeLabelRenderer>
        {/* Branch Label (TRUE/FALSE) */}
        {effectiveLabel && (
          <Box
            sx={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY - 18}px)`,
              pointerEvents: 'none',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.5rem',
                fontWeight: 500,
                color: textColor,
                bgcolor: 'white',
                px: 0.8,
                py: 0.2,
                borderRadius: '4px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                textTransform: 'uppercase',
              }}
            >
              {effectiveLabel}
            </Typography>
          </Box>
        )}
      </EdgeLabelRenderer>
    </>
  );
}
