import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MarkerType,
  Node,
  Panel,
  ConnectionLineType,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Box,
  IconButton,
  Tooltip,
  alpha,
  CircularProgress,
} from '@mui/material';
import { Save, AutoAwesome, PlayArrow } from '@mui/icons-material';
import { t } from 'i18next';

import StartNode from './CustomNodes/StartNode';
import ApiNode from './CustomNodes/ApiNode';
import ConditionNode from './CustomNodes/ConditionNode';
import CircleLabelEdge from './CustomNodes/CircleLabelEdge';
import { useRunResultModal } from './hooks/useRunResultModal';
import { AppLoadingOverlay } from '../common/AppLoadingOverlay';

import { useRouterState } from '@/context/RouterContext';

const nodeTypes = {
  START: StartNode,
  API: ApiNode,
  LOGIC: ConditionNode,
};

const edgeTypes = {
  circle: CircleLabelEdge,
};

interface FlowCanvasProps {
  onNodeSelect: (nodeId: string | null) => void;
}

const FlowCanvasInternal = ({ onNodeSelect }: FlowCanvasProps) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setNodes,
    setIsMappingOpen,
    saveRouter,
    prepareDeployment,
    isSaving,
    isDeploying,
    openConditionModal,
    isDraggable,
    runRouter,
    isRunning,
    isRunResultModalOpen,
    setIsRunResultModalOpen,
    lastRunResult,
    setOpenPopupIntent,
  } = useRouterState();

  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const { showRunResultModal, hideRunResultModal } = useRunResultModal();

  useEffect(() => {
    if (isRunResultModalOpen) {
      showRunResultModal(
        `${t('Execution Result')}`,
        () => setIsRunResultModalOpen(false),
        { lastRunResult },
      );
    } else {
      hideRunResultModal();
    }
  }, [isRunResultModalOpen]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowInstance || !reactFlowWrapper.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const dataStr = event.dataTransfer.getData('application/reactflow');
      if (!dataStr) return;

      const { type, data } = JSON.parse(dataStr);

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: Node = {
        id:
          type === 'API'
            ? `API_${data.id}_${Date.now()}`
            : `${type}_${Date.now()}`,
        type: type,
        position,
        data: {
          label: data.intentName || data.name,
          endpoint: data.endpoint || '',
          id: data.id || null,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes],
  );

  const onSelectionChange = useCallback(
    ({ nodes }: { nodes: Node[] }) => {
      if (nodes.length > 0) {
        onNodeSelect(nodes[0].id);
      } else {
        onNodeSelect(null);
        setIsMappingOpen(false); // Hide mapping when nothing is selected
      }
    },
    [onNodeSelect, setIsMappingOpen],
  );

  const onNodeDoubleClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === 'LOGIC') {
        openConditionModal(node.id);
      } else if (node.type === 'START') {
        setOpenPopupIntent(true);
      } else {
        onNodeSelect(node.id);
        setIsMappingOpen(true);
      }
    },
    [onNodeSelect, setIsMappingOpen, openConditionModal],
  );

  return (
    <div style={{ height: '100%' }} ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onSelectionChange={onSelectionChange}
        onNodeDoubleClick={onNodeDoubleClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        nodesDraggable={isDraggable}
        deleteKeyCode="Delete"
        defaultEdgeOptions={{
          type: 'circle',
          animated: false,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#cbd5e1',
            strokeWidth: 2,
          },
          style: { stroke: '#cbd5e1', strokeWidth: 2 },
        }}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={{
          stroke: '#cbd5e1',
          strokeWidth: 2,
        }}
      >
        <Background
          color="#f1f5f9"
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
        />
        <Controls />
        {/* <MiniMap zoomable pannable /> */}

        {/* Floating Action Buttons */}
        <Panel position="top-right">
          <Box sx={{ display: 'flex', gap: 2, p: 2 }}>
            <Tooltip title={t('Run Flow')}>
              <IconButton
                onClick={runRouter}
                disabled={isRunning}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: '#10b981',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)',
                  color: 'white',
                  '&:hover': {
                    bgcolor: '#059669',
                    transform: 'translateY(-2px)',
                  },
                  '&.Mui-disabled': {
                    bgcolor: '#10b981',
                    opacity: 0.6,
                  },
                  transition: 'all 0.2s',
                }}
              >
                {isRunning ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  <PlayArrow sx={{ fontSize: 28 }} />
                )}
              </IconButton>
            </Tooltip>
            <Tooltip title={t('Save Draft')}>
              <IconButton
                onClick={saveRouter}
                disabled={isSaving}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: 'white',
                  border: '1px solid',
                  borderColor: alpha('#2563eb', 0.2),
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  color: 'primary.main',
                  '&:hover': {
                    bgcolor: alpha('#2563eb', 0.04),
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                {isSaving ? (
                  <CircularProgress size={20} />
                ) : (
                  <Save sx={{ fontSize: 24 }} />
                )}
              </IconButton>
            </Tooltip>

            <Tooltip title={t('Deploy to Production')}>
              <IconButton
                onClick={prepareDeployment}
                disabled={isDeploying}
                sx={{
                  width: 48,
                  height: 48,
                  background:
                    'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                  color: 'white',
                  '&:hover': {
                    boxShadow: '0 6px 16px rgba(99, 102, 241, 0.6)',
                    transform: 'translateY(-2px)',
                  },
                  '&.Mui-disabled': {
                    opacity: 0.7,
                    color: 'rgba(255,255,255,0.8)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                {isDeploying ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <AutoAwesome sx={{ fontSize: 24 }} />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </Panel>
      </ReactFlow>
    </div>
  );
};

// Wrap with provider to use reactflow hooks
const FlowCanvas = (props: FlowCanvasProps) => (
  <FlowCanvasInternal {...props} />
);

export default FlowCanvas;
