import { useTranslation } from 'react-i18next';
import {
  alpha,
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { Close, Settings } from '@mui/icons-material';
import { useEffect, useCallback, useState } from 'react';

import NodeInfoPanel from './NodeInfoPanel';
import MappingArea from './MappingArea';
import ConfirmModal from '../modal/ConfirmModal';

import { COLORS } from '@/lib/theme';
import { useRouterState } from '@/context/RouterContext';
import Sidebar from '@/components/RouterBuilder/Sidebar';
import RouterViewer from '@/components/RouterBuilder/RouterViewer';
import FlowCanvas from '@/components/RouterBuilder/FlowCanvas';
import { FieldMapping } from '@/lib/types/routerBuilder';
import { useConditionEditModal } from '@/components/RouterBuilder/hooks/useConditionEditModal';
import { useDeploymentReviewModal } from '@/components/RouterBuilder/hooks/useDeploymentReviewModal';

type Props = {
  nodeId?: string | null;
  previewApi?: (apiId: string) => void;
  setLoading?: (loading: boolean) => void;
};

const RouteBuider = ({ nodeId = null, previewApi, setLoading }: Props) => {
  const { t } = useTranslation();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const {
    isDeploying,
    isDeployModalOpen,
    setIsDeployModalOpen,
    deploymentPlan,
    deployRouter,
    isLoading,
    isMappingOpen,
    setIsMappingOpen,
    isConditionModalOpen,
    editingNodeId,
    closeConditionModal,
    nodeConfigs,
    updateNodeLogic,
    updateNodeConfig,
    nodes,
    isViewMode,
    apis,
  } = useRouterState();
  const [draftMappings, setDraftMappings] = useState<FieldMapping[]>([]);

  useEffect(() => {
    if (isMappingOpen && selectedNodeId) {
      setDraftMappings(nodeConfigs[selectedNodeId]?.mappings || []);
    }
  }, [isMappingOpen, selectedNodeId, nodeConfigs]);

  useEffect(() => {
    if (setLoading) {
      setLoading(isLoading || isDeploying);
    }
  }, [isLoading, isDeploying, setLoading]);

  const { showConditionEditModal, hideConditionEditModal } =
    useConditionEditModal();
  const { showDeploymentReviewModal, hideDeploymentReviewModal } =
    useDeploymentReviewModal();

  {
    /* Conditional Edit Modal */
  }
  useEffect(() => {
    if (isConditionModalOpen) {
      showConditionEditModal(
        `${t('Edit Condition Logic')} ${editingNode?.data.label || 'Branching Logic'}`,
        closeConditionModal,
        {
          currentLogic,
          editingNodeId,
          nodeConfigs,
          updateNodeLogic,
          updateNodeConfig,
        },
      );
    } else {
      hideConditionEditModal();
    }
  }, [isConditionModalOpen, nodeConfigs]);

  {
    /* Deploy Modal */
  }
  useEffect(() => {
    if (isDeployModalOpen) {
      showDeploymentReviewModal(
        'Deployment Review',
        () => {
          setIsDeployModalOpen(false);
        },
        deployRouter,
        { deploymentPlan },
      );
    } else {
      hideDeploymentReviewModal();
    }
  }, [isDeployModalOpen]);

  const editingNode = nodes.find((n: { id: any }) => n.id === editingNodeId);
  const currentLogic = editingNodeId
    ? nodeConfigs[editingNodeId]?.branch_text || ''
    : '';

  const handleNodeSelect = useCallback(
    (id: string | null) => {
      if (id !== selectedNodeId) {
        setSelectedNodeId(id);
        setIsPanelOpen(true);
      }
    },
    [selectedNodeId],
  );

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: COLORS.blueGrey[100],
        borderRadius: 2,
      }}
    >
      {/* Global CSS to force solid lines (nét liền) */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
                .react-flow__edge-path {
                    stroke: #cbd5e1 !important;
                    stroke-dasharray: 0 !important;
                    stroke-dashoffset: 0 !important;
                    animation: none !important;
                }
                .react-flow__edge.animated path {
                    stroke: #cbd5e1 !important;
                    animation: none !important;
                    stroke-dasharray: 0 !important;
                }
                .react-flow__arrowhead,
                .react-flow__arrowhead path,
                .react-flow__arrowhead polyline,
                .react-flow__arrowhead polygon {
                    fill: #cbd5e1 !important;
                    stroke: #cbd5e1 !important;
                }
                .react-flow__edge marker path, 
                .react-flow__edge marker polyline, 
                .react-flow__edge marker polygon {
                    fill: #cbd5e1 !important;
                    stroke: #cbd5e1 !important;
                }
                .react-flow__handle {
                    background-color: #cbd5e1 !important;
                    border-color: white !important;
                }
                .react-flow__handle:hover {
                    background-color: #94a3b8 !important;
                }
                /* Edge Selection Highlight */
                .react-flow__edge.selected .react-flow__edge-path {
                    stroke: #2563eb !important;
                    stroke-width: 3 !important;
                }
                .react-flow__edge.selected .react-flow__arrowhead path,
                .react-flow__edge.selected .react-flow__arrowhead polyline,
                .react-flow__edge.selected .react-flow__arrowhead polygon,
                .react-flow__edge.selected marker path {
                    fill: #2563eb !important;
                    stroke: #2563eb !important;
                }
            `,
        }}
      />
      {/* Sidebar Container */}
      {!isViewMode && (
        <Box
          sx={{
            width: 280,
            flexShrink: 0,
            borderRight: '1px solid',
            borderColor: 'divider',
            zIndex: 1200,
          }}
        >
          <Sidebar previewApi={previewApi} />
        </Box>
      )}

      {/* Main Content Area */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Loading/Deploying Overlay */}
        {(isLoading || isDeploying) && !setLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: 'rgba(255,255,255,0.7)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 800, color: 'primary.main' }}
            >
              {isLoading ? 'Loading Router...' : 'Deploying Router...'}
            </Typography>
            <Box
              sx={{
                width: '200px',
                height: '4px',
                bgcolor: 'grey.200',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  bgcolor: 'primary.main',
                  animation: 'loading 1.5s infinite linear',
                  '@keyframes loading': {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' },
                  },
                }}
              />
            </Box>
          </Box>
        )}

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'row',
            overflow: 'hidden',
          }}
        >
          {/* Canvas Area */}
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
              bgcolor: '#f1f5f9',
              borderRight: '1px solid',
              borderColor: 'divider',
            }}
          >
            {isViewMode ? (
              <RouterViewer />
            ) : (
              <FlowCanvas onNodeSelect={handleNodeSelect} />
            )}
          </Box>

          {/* Right Property Sidebar */}
          {!isViewMode && isPanelOpen && (
            <Box
              sx={{
                width: 280,
                flexShrink: 0,
                bgcolor: 'background.paper',
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                borderLeft: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box
                sx={{
                  height: 48,
                  px: 2,
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  flexShrink: 0,
                }}
              >
                <Settings sx={{ mr: 1, fontSize: 16 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  {t('Properties')}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <IconButton size="small" onClick={() => setIsPanelOpen(false)}>
                  <Close sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>

              <Box
                sx={{
                  flexGrow: 1,
                  overflowY: 'auto',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: 'transparent',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: alpha('#94a3b8', 0.2),
                    borderRadius: '10px',
                  },
                  '&::-webkit-scrollbar-thumb:hover': {
                    background: alpha('#94a3b8', 0.4),
                  },
                }}
              >
                <NodeInfoPanel nodeId={selectedNodeId} />
              </Box>
            </Box>
          )}
        </Box>
      </Box>
      {/* Conditional Mapping Modal */}
      <ConfirmModal
        open={(() => {
          return (
            ((!isViewMode && isMappingOpen && selectedNodeId) as boolean) ||
            false
          );
        })()}
        title={'Step Configuration'}
        message={
          <MappingArea
            selectedNodeId={selectedNodeId || ''}
            apis={apis}
            mappings={draftMappings}
            onMappingsChange={setDraftMappings}
          />
        }
        onConfirm={() => {
          if (selectedNodeId) {
            updateNodeConfig(selectedNodeId, { mappings: draftMappings });
          }
          setIsMappingOpen(false);
        }}
        onCancel={() => setIsMappingOpen(false)}
        confirmButton={
          <Stack direction={'row'} display={'flex'}>
            <Button
              onClick={() => setIsMappingOpen(false)}
              variant="outlined"
              sx={{
                color: 'black',
                borderColor: 'black',
                height: 30,
                lineHeight: 0,
                marginRight: '8px',
              }}
            >
              {t('CANCEL')}
            </Button>
            <Button
              onClick={() => {
                if (selectedNodeId) {
                  updateNodeConfig(selectedNodeId, { mappings: draftMappings });
                }
                setIsMappingOpen(false);
              }}
            >
              {t('CONFIRM')}
            </Button>
          </Stack>
        }
        type="POPUP"
        options={{ size: '1200px' }}
      />
    </Box>
  );
};

export default RouteBuider;
