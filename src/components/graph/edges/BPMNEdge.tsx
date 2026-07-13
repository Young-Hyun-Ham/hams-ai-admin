import React from 'react';
import {
  useReactFlow,
  EdgeProps,
  EdgeLabelRenderer,
  BaseEdge,
  getBezierPath,
  getSmoothStepPath,
} from '@xyflow/react';
import { alpha, Box, IconButton } from '@mui/material';
import { Wrench, Trash2 } from 'lucide-react';

/**
 * Custom edge component for the graph editor.
 * Renders bezier or step paths based on the `data.pathType` property.
 * When selected, shows action buttons (edit type, delete) and endpoint indicators.
 */
const BPMNEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
  data,
  label,
}: EdgeProps) => {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] =
    data?.pathType === 'step'
      ? getSmoothStepPath({
          sourceX,
          sourceY,
          sourcePosition,
          targetX,
          targetY,
          targetPosition,
          borderRadius: 0,
        })
      : getBezierPath({
          sourceX,
          sourceY,
          sourcePosition,
          targetX,
          targetY,
          targetPosition,
        });

  const onDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((edge) => edge.id !== id));
  };

  const onOpenMenu = data?.onOpenMenu as any;

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      {selected && (
        <>
          <circle
            cx={sourceX}
            cy={sourceY}
            r={4}
            fill={style.stroke || '#3b82f6'}
            stroke="white"
            strokeWidth={2}
          />
          <circle
            cx={targetX}
            cy={targetY}
            r={4}
            fill={style.stroke || '#3b82f6'}
            stroke="white"
            strokeWidth={2}
          />
          <EdgeLabelRenderer>
            <div
              style={{
                position: 'absolute',
                transform: `translate(-50%, -100%) translate(${labelX}px,${labelY - 10}px)`,
                background: 'white',
                padding: '4px',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                display: 'flex',
                gap: '4px',
                zIndex: 1000,
                pointerEvents: 'all',
                border: '1px solid #e2e8f0',
              }}
              className="nodrag nopan"
            >
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenMenu?.(e, id);
                }}
                sx={{
                  p: 0.5,
                  color: '#64748b',
                  '&:hover': { bgcolor: '#f1f5f9', color: '#4f46e5' },
                }}
              >
                <Wrench size={14} />
              </IconButton>
              <IconButton
                size="small"
                onClick={onDelete}
                sx={{
                  p: 0.5,
                  color: '#64748b',
                  '&:hover': {
                    bgcolor: alpha('#ef4444', 0.1),
                    color: '#ef4444',
                  },
                }}
              >
                <Trash2 size={14} />
              </IconButton>
            </div>
          </EdgeLabelRenderer>
        </>
      )}
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              background: 'white',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '10px',
              fontWeight: 600,
              color: '#64748b',
              pointerEvents: 'none',
              border: '1px solid #e2e8f0',
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

export const edgeTypes = {
  default: BPMNEdge,
  step: BPMNEdge,
};

export default BPMNEdge;
