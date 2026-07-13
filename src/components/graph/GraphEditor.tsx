'use client';
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, alpha, useMediaQuery, useTheme } from '@mui/material';
import { ReactFlowProvider, Node, useStore } from '@xyflow/react';
import { Info, Layout } from 'lucide-react';

import FlowCanvas from './FlowCanvas';
import { Sidebar } from './Sidebar';
import { graphService } from '@/lib/api/services';
import { VisualizationDataRes } from '@/lib/types/graph';
import {
  TreeItem,
  buildTreeFromVisualizationData,
  getTreeNodesState,
} from './data/treeData';

// Inner component: must be child of ReactFlowProvider
import { useRef } from 'react';
import { LocalGraphChanges } from '@/lib/types/graph';

const GraphEditorInner = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  const [rightSidebarTab, setRightSidebarTab] = useState<
    'info' | 'chunks' | 'edit'
  >('info');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [leftCollapsed, setLeftCollapsed] = useState(isMobile);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const { t } = useTranslation();

  const [visualizationData, setVisualizationData] =
    useState<VisualizationDataRes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [treeData, setTreeData] = useState<TreeItem[]>([]);

  // ─── Local Changes Tracking Ref ─────────────────────────────
  const localChangesRef = useRef<LocalGraphChanges>({
    addedNodes: [],
    modifiedNodes: new Map(),
    deletedNodeIds: new Set(),
    addedEdges: [],
    deletedEdgeIds: new Set(),
    modifiedEdges: new Map(),
  });

  const clearLocalChanges = useCallback(() => {
    localChangesRef.current = {
      addedNodes: [],
      modifiedNodes: new Map(),
      deletedNodeIds: new Set(),
      addedEdges: [],
      deletedEdgeIds: new Set(),
      modifiedEdges: new Map(),
    };
  }, []);

  const handleNodeAdded = useCallback((node: any) => {
    localChangesRef.current.addedNodes.push(node);
  }, []);

  const handleNodeModified = useCallback(
    (id: string, properties: Record<string, any>) => {
      const addedNodeIndex = localChangesRef.current.addedNodes.findIndex(
        (n) => n.id === id,
      );
      if (addedNodeIndex > -1) {
        localChangesRef.current.addedNodes[addedNodeIndex] = {
          ...localChangesRef.current.addedNodes[addedNodeIndex],
          properties: {
            ...localChangesRef.current.addedNodes[addedNodeIndex].properties,
            ...properties,
          },
          data: {
            ...localChangesRef.current.addedNodes[addedNodeIndex].data,
            ...properties,
            label:
              properties.name ||
              properties.label ||
              localChangesRef.current.addedNodes[addedNodeIndex].data.label,
          },
        };
      } else {
        const existing = localChangesRef.current.modifiedNodes.get(id) || {};
        localChangesRef.current.modifiedNodes.set(id, {
          ...existing,
          ...properties,
        });
      }
    },
    [],
  );

  const handleNodeDeleted = useCallback(
    (id: string, connectedEdgeIds: string[]) => {
      localChangesRef.current.addedNodes =
        localChangesRef.current.addedNodes.filter((n) => n.id !== id);
      localChangesRef.current.modifiedNodes.delete(id);
      localChangesRef.current.deletedNodeIds.add(id);

      connectedEdgeIds.forEach((edgeId) => {
        localChangesRef.current.addedEdges =
          localChangesRef.current.addedEdges.filter((e) => e.id !== edgeId);
        localChangesRef.current.modifiedEdges.delete(edgeId);
        localChangesRef.current.deletedEdgeIds.add(edgeId);
      });
    },
    [],
  );

  const handleEdgeAdded = useCallback((edge: any) => {
    localChangesRef.current.addedEdges.push(edge);
  }, []);

  const handleEdgeDeleted = useCallback((id: string) => {
    localChangesRef.current.addedEdges =
      localChangesRef.current.addedEdges.filter((e) => e.id !== id);
    localChangesRef.current.modifiedEdges.delete(id);
    localChangesRef.current.deletedEdgeIds.add(id);
  }, []);

  const handleEdgeModified = useCallback((id: string, edgeData: any) => {
    const addedEdgeIndex = localChangesRef.current.addedEdges.findIndex(
      (e) => e.id === id,
    );
    if (addedEdgeIndex > -1) {
      localChangesRef.current.addedEdges[addedEdgeIndex] = {
        ...localChangesRef.current.addedEdges[addedEdgeIndex],
        ...edgeData,
      };
    } else {
      const existing = localChangesRef.current.modifiedEdges.get(id) || {};
      localChangesRef.current.modifiedEdges.set(id, {
        ...existing,
        ...edgeData,
      });
    }
  }, []);

  const loadGraphData = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const data = await graphService.getVisualizationData();
      setVisualizationData(data);
      const tree = buildTreeFromVisualizationData(data);
      setTreeData(tree);
    } catch (error) {
      console.error('Failed to fetch graph visualization data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const initData = async () => {
      try {
        const data = await graphService.getVisualizationData();
        if (!ignore) {
          setVisualizationData(data);
          setTreeData(buildTreeFromVisualizationData(data));
        }
      } catch (error) {
        console.error('Failed to fetch graph visualization data:', error);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };
    initData();
    return () => {
      ignore = true;
    };
  }, []);

  const { allTreeNodeIds, checkedNodeIds } = useMemo(
    () => getTreeNodesState(treeData),
    [treeData],
  );

  // Derived selected node using a custom Zustand selector to prevent re-renders when node position changes during drag
  const selectedNode = useStore(
    useCallback(
      (state: any) => {
        const node = state.nodes.find((n: any) => n.id === selectedNodeId);
        if (!node) return null;
        return {
          id: node.id,
          type: node.type,
          data: node.data,
        };
      },
      [selectedNodeId],
    ),
    useCallback((oldNode: any, newNode: any) => {
      if (!oldNode && !newNode) return true;
      if (!oldNode || !newNode) return false;
      return (
        oldNode.id === newNode.id &&
        oldNode.type === newNode.type &&
        oldNode.data === newNode.data
      );
    }, []),
  );

  // Auto-collapse on resize
  const [prevIsMobile, setPrevIsMobile] = useState(isMobile);
  const [prevIsTablet, setPrevIsTablet] = useState(isTablet);

  if (isMobile !== prevIsMobile || isTablet !== prevIsTablet) {
    setPrevIsMobile(isMobile);
    setPrevIsTablet(isTablet);
    if (isMobile) {
      setLeftCollapsed(true);
      setRightCollapsed(true);
    } else if (isTablet) {
      setLeftCollapsed(false);
      setRightCollapsed(true);
    } else {
      setLeftCollapsed(false);
      setRightCollapsed(false);
    }
  }

  // When a node is selected on mobile, show the right sidebar
  const [prevSelectedNodeId, setPrevSelectedNodeId] = useState(
    selectedNode?.id,
  );

  if (selectedNode?.id !== prevSelectedNodeId) {
    setPrevSelectedNodeId(selectedNode?.id);
    if (selectedNode && isMobile) {
      setRightCollapsed(false);
      setLeftCollapsed(true);
    }
  }

  const toggleLeft = () => setLeftCollapsed(!leftCollapsed);
  const toggleRight = () => setRightCollapsed(!rightCollapsed);

  const handleNodeSelect = (
    node: Node | null,
    tab?: 'info' | 'chunks' | 'edit' | null,
  ) => {
    setSelectedNodeId(node ? node.id : null);
    if (tab && tab !== 'info') {
      setRightSidebarTab(tab);
    } else if (node) {
      setRightSidebarTab('info');
    }

    if (node && rightCollapsed && !isMobile) {
      setRightCollapsed(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        bgcolor: '#f8fafc',
        border: `1px solid ${theme.palette.grey[200]}`,
      }}
    >
      {/* Content Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {isMobile && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Box
              onClick={toggleLeft}
              sx={{
                p: 1,
                borderRadius: '6px',
                bgcolor: !leftCollapsed ? alpha('#4f46e5', 0.1) : 'transparent',
                cursor: 'pointer',
              }}
            >
              <Layout
                size={20}
                color={!leftCollapsed ? '#4f46e5' : '#64748b'}
              />
            </Box>
            <Box
              onClick={toggleRight}
              sx={{
                p: 1,
                borderRadius: '6px',
                bgcolor: !rightCollapsed
                  ? alpha('#4f46e5', 0.1)
                  : 'transparent',
                cursor: 'pointer',
              }}
            >
              <Info size={20} color={!rightCollapsed ? '#4f46e5' : '#64748b'} />
            </Box>
          </Box>
        )}
        {/* Left Sidebar Container */}
        <Box
          sx={{
            width: leftCollapsed ? 0 : 280,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            position: isMobile ? 'absolute' : 'relative',
            height: '100%',
            zIndex: isMobile ? 1001 : 10,
            left: 0,
            bgcolor: 'white',
            borderRight: leftCollapsed ? 'none' : '1px solid #e2e8f0',
            transform:
              isMobile && leftCollapsed ? 'translateX(-100%)' : 'translateX(0)',
            boxShadow:
              isMobile && !leftCollapsed
                ? '10px 0 30px rgba(0,0,0,0.05)'
                : 'none',
          }}
        >
          <Sidebar
            type="left"
            onClose={toggleLeft}
            visualizationData={visualizationData}
            isTreeLoading={isLoading}
            treeData={treeData}
            setTreeData={setTreeData}
          />
        </Box>

        {/* Left Toggle Button (Desktop Only) */}
        {!isMobile && (
          <Box
            onClick={toggleLeft}
            sx={{
              position: 'absolute',
              left: leftCollapsed ? 12 : 268,
              top: 16,
              zIndex: 20,
              width: 24,
              height: 24,
              bgcolor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              transition:
                'left 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s',
              '&:hover': { transform: 'scale(1.1)', bgcolor: '#f8fafc' },
            }}
          >
            <Typography
              sx={{ fontSize: '16px', fontWeight: 700, color: '#64748b' }}
            >
              {leftCollapsed ? t('›') : t('‹')}
            </Typography>
          </Box>
        )}
        {/* Main Flow Area */}
        <Box sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <FlowCanvas
            onNodeSelect={handleNodeSelect}
            visualizationData={visualizationData}
            onRefresh={loadGraphData}
            isDataLoading={isLoading}
            checkedNodeIds={checkedNodeIds}
            allTreeNodeIds={allTreeNodeIds}
            localChangesRef={localChangesRef}
            clearLocalChanges={clearLocalChanges}
            onNodeAdded={handleNodeAdded}
            onNodeDeleted={handleNodeDeleted}
            onEdgeAdded={handleEdgeAdded}
            onEdgeDeleted={handleEdgeDeleted}
            onEdgeModified={handleEdgeModified}
          />
        </Box>

        {/* Right Toggle Button (Desktop Only) */}
        {!isMobile && (
          <Box
            onClick={toggleRight}
            sx={{
              position: 'absolute',
              right: rightCollapsed ? 12 : 412,
              top: 16,
              zIndex: 20,
              width: 24,
              height: 24,
              bgcolor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 1,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              transition:
                'right 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s',
              '&:hover': { transform: 'scale(1.1)', bgcolor: '#f8fafc' },
            }}
          >
            <Typography
              sx={{ fontSize: '16px', fontWeight: 700, color: '#64748b' }}
            >
              {rightCollapsed ? t('‹') : t('›')}
            </Typography>
          </Box>
        )}
        {/* Right Sidebar Container */}
        <Box
          sx={{
            width: rightCollapsed ? 0 : { xs: '85vw', sm: 420 },
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
            position: isMobile ? 'absolute' : 'relative',
            height: '100%',
            zIndex: isMobile ? 1001 : 10,
            right: 0,
            bgcolor: 'white',
            border: '1px solid #e2e8f0',
            mr: 1,
            borderLeft: rightCollapsed ? 'none' : '1px solid #e2e8f0',
            transform:
              isMobile && rightCollapsed ? 'translateX(100%)' : 'translateX(0)',
            boxShadow:
              isMobile && !rightCollapsed
                ? '-10px 0 30px rgba(0,0,0,0.05)'
                : 'none',
          }}
        >
          <Sidebar
            type="right"
            selectedNode={selectedNode}
            onClose={toggleRight}
            activeTab={rightSidebarTab}
            onTabChange={(tab) => {
              if (tab) setRightSidebarTab(tab);
            }}
            onNodeModified={handleNodeModified}
            onNodeDeleted={handleNodeDeleted}
          />
        </Box>
      </Box>
    </Box>
  );
};

const GraphEditor = () => (
  <ReactFlowProvider>
    <GraphEditorInner />
  </ReactFlowProvider>
);

export default GraphEditor;
