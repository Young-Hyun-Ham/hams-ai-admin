import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, TextField, Button, Stack } from '@mui/material';
import { Node, useReactFlow } from '@xyflow/react';

import { useGraphStyles } from '../useGraphStyles';
import useAlert from '@/lib/hooks/useAlert';
import { DeleteIcon } from '@/app/builder/components/icons/Icons';

interface EditNodeTabProps {
  selectedNode: Node;
  onClose?: () => void;
  onTabChange?: (tab: 'info' | 'chunks' | 'edit' | null) => void;
  onNodeModified?: (id: string, properties: Record<string, any>) => void;
  onNodeDeleted?: (id: string, connectedEdgeIds: string[]) => void;
}

/**
 * "Edit" tab: form to edit node properties, save changes, and delete nodes.
 * Uses useGraphStyles hook to get dynamic node styles (replaces old NODE_TYPE_STYLE import).
 */
const EditNodeTab = ({
  selectedNode,
  onClose,
  onTabChange,
  onNodeModified,
  onNodeDeleted,
}: EditNodeTabProps) => {
  const { t } = useTranslation();
  const { showConfirm } = useAlert();
  const { setNodes, setEdges, getEdges } = useReactFlow();
  const { nodeTypeStyles } = useGraphStyles();

  // ─── Local form state ───────────────────────────────────────

  const [editLabel, setEditLabel] = React.useState<string>(
    (selectedNode?.data?.label as string) || '',
  );
  const [editNodeType, setEditNodeType] = React.useState<string>(
    (selectedNode?.data?.type as string) || '',
  );
  const [editDomain, setEditDomain] = React.useState<string>(
    (selectedNode?.data?.domain as string) || '',
  );
  const [editDesc, setEditDesc] = React.useState<string>(
    (selectedNode?.data?.desc as string) || '',
  );
  const [editSourceDoc, setEditSourceDoc] = React.useState<string>(
    (selectedNode?.data?.sourceDoc as string) || '',
  );

  // ─── Actions ────────────────────────────────────────────────

  const handleSave = () => {
    const style = nodeTypeStyles[editNodeType] || {};
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNode.id
          ? {
              ...n,
              type: editNodeType,
              data: {
                ...n.data,
                label: editLabel,
                type: editNodeType,
                domain: editDomain,
                desc: editDesc,
                sourceDoc: editSourceDoc,
                nodeBgColor: style.bg,
                nodeBorder: style.border,
                nodeColor: style.color,
              },
            }
          : n,
      ),
    );

    // Track modification locally
    onNodeModified?.(selectedNode.id, {
      name: editLabel,
      label: editLabel,
      type: editNodeType,
      domain: editDomain,
      desc: editDesc,
      description: editDesc,
      sourceDoc: editSourceDoc,
    });
  };

  const removeNode = async (id: string) => {
    if (
      await showConfirm(t('Confirm'), t('Do you want to delete this node?'))
    ) {
      const connectedEdges = getEdges().filter(
        (e) => e.source === id || e.target === id,
      );
      const connectedEdgeIds = connectedEdges.map((e) => e.id);

      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));

      onNodeDeleted?.(id, connectedEdgeIds);
      if (onClose) onClose();
    }
  };

  // ─── Shared field styles ────────────────────────────────────

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      bgcolor: '#f8fafc',
      borderRadius: '8px',
      fontSize: '0.95rem',
      '& fieldset': { borderColor: '#e2e8f0' },
      '&:hover fieldset': { borderColor: '#cbd5e1' },
    },
  };

  // ─── Render ─────────────────────────────────────────────────

  return (
    <Box
      component="form"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 1,
        '& *': { fontSize: 'inherit' },
        '& .MuiInputBase-input::placeholder': { fontSize: '12px' },
        '& .MuiInputLabel-root': { fontSize: '12px' },
        '& .MuiInputLabel-shrink': {
          transform: 'translate(12px, -9px) scale(1)',
        },
      }}
    >
      <TextField
        label="Node Name"
        value={editLabel}
        onChange={(e) => setEditLabel(e.target.value)}
        fullWidth
        size="small"
        variant="outlined"
        sx={fieldSx}
      />
      <TextField
        select
        label="Node Type"
        value={editNodeType}
        onChange={(e) => setEditNodeType(e.target.value)}
        fullWidth
        size="small"
        variant="outlined"
        SelectProps={{
          native: true,
          displayEmpty: true,
          renderValue: (selected) => {
            if (!selected) {
              return (
                <span style={{ color: '#aaa' }}>{t('Select an option')}</span>
              );
            }
            return selected as string;
          },
        }}
        sx={fieldSx}
        InputLabelProps={{ shrink: true }}
      >
        <option value="stream">Stream</option>
        <option value="module">Module</option>
        <option value="process">Process</option>
        <option value="rule">Rule</option>
      </TextField>
      <TextField
        label="Domain"
        value={editDomain}
        onChange={(e) => setEditDomain(e.target.value)}
        fullWidth
        size="small"
        variant="outlined"
        sx={fieldSx}
      />
      <TextField
        label="Description"
        value={editDesc}
        onChange={(e) => setEditDesc(e.target.value)}
        fullWidth
        size="small"
        variant="outlined"
        multiline
        minRows={3}
        sx={fieldSx}
      />
      <TextField
        label="Source Document"
        placeholder="Document path or URL"
        value={editSourceDoc}
        onChange={(e) => setEditSourceDoc(e.target.value)}
        fullWidth
        size="small"
        variant="outlined"
        sx={fieldSx}
      />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            disableElevation
            sx={{ textTransform: 'none' }}
            onClick={handleSave}
          >
            {t('Save Node')}
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            sx={{ textTransform: 'none', width: 30 }}
            onClick={() => onTabChange?.('info')}
          >
            {t('Cancel')}
          </Button>
        </Stack>
        <Box />
        <Button
          variant="outlined"
          color="error"
          sx={{
            color: '#ef4444',
            borderColor: '#ef4444',
            textTransform: 'none',
          }}
          startIcon={<DeleteIcon />}
          onClick={() => removeNode(selectedNode.id)}
        >
          {t('Delete')}
        </Button>
      </Box>
    </Box>
  );
};

export default EditNodeTab;
