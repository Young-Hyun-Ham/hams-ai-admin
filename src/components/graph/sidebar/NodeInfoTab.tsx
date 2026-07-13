import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Chip, alpha } from '@mui/material';
import { Edge } from '@xyflow/react';

interface NodeProps {
  id: string;
  type: string;
  stream: string;
  module: string;
  domain: string;
  label: string;
  desc: string;
  tags: string[];
}

const DetailRow = ({ label, value, highlight, color }: any) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      py: 0.75,
      borderBottom: highlight ? 'none' : '1px solid #f1f5f9',
    }}
  >
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ fontSize: '0.85rem' }}
    >
      {label}
    </Typography>
    {highlight ? (
      <Chip
        label={value}
        size="small"
        sx={{
          bgcolor: alpha(color || '#6366f1', 0.1),
          color: color || '#6366f1',
          fontWeight: 700,
          borderRadius: '4px',
          fontSize: '0.7rem',
        }}
      />
    ) : (
      <Typography
        variant="body2"
        sx={{ fontWeight: 600, color: '#1e293b', fontSize: '0.85rem' }}
      >
        {value}
      </Typography>
    )}
  </Box>
);

interface NodeInfoTabProps {
  nodeProps: NodeProps;
  nodeEdges: Edge[];
}

/**
 * "Node Info" tab: displays node properties, relationships, tags, and description.
 */
const NodeInfoTab = ({ nodeProps, nodeEdges }: NodeInfoTabProps) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Node Properties */}
      <Box sx={{ bgcolor: '#f8fafc', borderRadius: 2, p: 2, mb: 0 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: '#6366f1',
            letterSpacing: '0.05em',
          }}
        >
          {t('Node Info')}
        </Typography>
        <Box sx={{ mt: 1, '& *': { fontSize: '12px !important' } }}>
          <DetailRow label={t('Node ID')} value={nodeProps.id} />
          <DetailRow label={t('Type')} value={nodeProps.type} />
          <DetailRow label={t('Stream')} value={nodeProps.stream} />
          <DetailRow label={t('Module')} value={nodeProps.module} />
          <DetailRow label={t('Domain')} value={nodeProps.domain} />
        </Box>
      </Box>
      {/* Relationships */}
      <Box>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: '#64748b',
            letterSpacing: '0.05em',
          }}
        >
          {t('Relationships')}
        </Typography>
        <Box
          sx={{
            mt: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            '& *': { fontSize: '12px' },
          }}
        >
          <DetailRow
            label={t('Edges In')}
            value={
              nodeEdges
                .filter((e) => e.target === nodeProps.id)
                .map((e) => e.label)
                .join(', ') || t('None')
            }
          />
          <DetailRow
            label={t('Edges Out')}
            value={
              nodeEdges
                .filter((e) => e.source === nodeProps.id)
                .map((e) => e.label)
                .join(', ') || t('None')
            }
          />
        </Box>
      </Box>
      {/* Tags */}
      <Box>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: '#64748b',
            letterSpacing: '0.05em',
          }}
        >
          {t('Tags')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          {nodeProps.tags.map((tag, i) => (
            <Chip
              key={i}
              label={tag}
              size="small"
              sx={{
                fontSize: '0.7rem',
                bgcolor: alpha('#6366f1', 0.1),
                color: '#6366f1',
                fontWeight: 600,
                borderRadius: '4px',
              }}
            />
          ))}
        </Box>
      </Box>
      {/* Description */}
      <Box>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: '#64748b',
            letterSpacing: '0.05em',
          }}
        >
          {t('Description')}
        </Typography>
        <Typography
          variant="body2"
          sx={{ fontSize: '12px', color: '#64748b', mt: 0.5 }}
        >
          {nodeProps.desc || '-'}
        </Typography>
      </Box>
    </Box>
  );
};

export default NodeInfoTab;
