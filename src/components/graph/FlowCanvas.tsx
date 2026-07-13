import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  MarkerType,
  useReactFlow,
  Connection,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Box, useMediaQuery, useTheme } from '@mui/material';

import BusinessNodeComponent from './CustomNodes';
import { useAutoLayout } from './useAutoLayout';
import { useGraphStyles } from './useGraphStyles';
import { edgeTypes } from './edges/BPMNEdge';
import FlowToolbar from './panels/FlowToolbar';
import FlowLegend from './panels/FlowLegend';
import NodeContextMenu from './menus/NodeContextMenu';
import EdgeContextMenu from './menus/EdgeContextMenu';
import LLMPipelineDialog from './LLMPipelineDialog';
import MappingRuleDefinitionsDialog from './MappingRuleDefinitionsDialog';

import { graphService } from '@/lib/api/services';
import useAlert from '@/lib/hooks/useAlert';
import { VisualizationDataRes, LocalGraphChanges } from '@/lib/types/graph';

const nodeTypes = {
  business: BusinessNodeComponent,
  stream: BusinessNodeComponent,
  module: BusinessNodeComponent,
  process: BusinessNodeComponent,
  rule: BusinessNodeComponent,
};

interface FlowCanvasProps {
  onNodeSelect: (
    node: Node | null,
    tab?: 'info' | 'chunks' | 'edit' | null,
  ) => void;
  visualizationData: VisualizationDataRes | null;
  onRefresh: () => Promise<void>;
  isDataLoading: boolean;
  checkedNodeIds: Set<string>;
  allTreeNodeIds: Set<string>;
  localChangesRef: React.MutableRefObject<LocalGraphChanges>;
  clearLocalChanges: () => void;
  onNodeAdded: (node: any) => void;
  onNodeDeleted: (id: string, connectedEdgeIds: string[]) => void;
  onEdgeAdded: (edge: any) => void;
  onEdgeDeleted: (id: string) => void;
  onEdgeModified: (id: string, edgeData: any) => void;
}

const FlowCanvas = ({
  onNodeSelect,
  visualizationData,
  onRefresh,
  isDataLoading,
  checkedNodeIds,
  allTreeNodeIds,
  localChangesRef,
  clearLocalChanges,
  onNodeAdded,
  onNodeDeleted,
  onEdgeAdded,
  onEdgeDeleted,
  onEdgeModified,
}: FlowCanvasProps) => {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Fetch styles from service (mock data for now, real API later)
  const { nodeTypeStyles, edgeStyles, getEdgeStyle } = useGraphStyles();

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const { onLayout } = useAutoLayout();
  const { fitView, getNodes, getEdges, screenToFlowPosition } = useReactFlow();
  const [currentTool] = useState<'select' | 'pan'>('select');
  const [isLoading, setIsLoading] = useState(false);
  const [activeEdgeType] = useState<string>('PRECEDES');

  // Dialog states
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [executionStep, setExecutionStep] = useState<number>(0);

  // Edge context menu state
  const [edgeMenuPosition, setEdgeMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // Node context menu state
  const [nodeMenuPosition, setNodeMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [contextNode, setContextNode] = useState<Node | null>(null);

  // ─── Edge highlight logic ───────────────────────────────────

  const handleOpenEdgeMenu = useCallback(
    (event: React.MouseEvent, edgeId: string) => {
      setEdgeMenuPosition({ top: event.clientY, left: event.clientX });
      setSelectedEdgeId(edgeId);
    },
    [],
  );

  const edgesWithHighlight = React.useMemo(() => {
    return edges.map((edge) => {
      const isConnected =
        selectedNodeId &&
        (edge.source === selectedNodeId || edge.target === selectedNodeId);
      return {
        ...edge,
        style: {
          ...edge.style,
          strokeWidth: isConnected ? 3 : 2,
        },
        markerEnd: {
          ...(typeof edge.markerEnd === 'object'
            ? edge.markerEnd
            : { type: MarkerType.ArrowClosed }),
        },
        data: {
          ...edge.data,
          onOpenMenu: handleOpenEdgeMenu,
        },
      };
    });
  }, [edges, selectedNodeId, handleOpenEdgeMenu]);

  // ─── Node context menu handlers ─────────────────────────────

  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setNodeMenuPosition({ top: event.clientY, left: event.clientX });
      setContextNode(node);
      onNodeSelect(node, undefined);
    },
    [onNodeSelect],
  );

  const handleCloseNodeMenu = () => {
    setNodeMenuPosition(null);
    setContextNode(null);
  };

  const handleCloseEdgeMenu = () => {
    setEdgeMenuPosition(null);
    setSelectedEdgeId(null);
  };

  const handleEditNode = () => {
    if (contextNode) onNodeSelect(contextNode, 'edit');
    handleCloseNodeMenu();
  };

  const handleAddChildNode = useCallback(() => {
    if (!contextNode) return;
    const style = nodeTypeStyles['process'] || {
      bg: '#ffffff',
      border: '2px solid #dde1f0',
    };
    const id = `n-${Date.now()}`;
    const newNode: Node = {
      id,
      type: 'process',
      position: { x: contextNode.position.x + 250, y: contextNode.position.y },
      data: {
        label: 'New Node',
        stream: contextNode.data.stream,
        type: 'process',
        domain: contextNode.data.domain,
        desc: 'New child node added via context menu.',
        nodeBgColor: style.bg,
        nodeBorder: style.border,
        nodeColor: style.color,
      },
    };

    const styleConfig = getEdgeStyle(activeEdgeType);
    const newEdge: Edge = {
      id: `e-${contextNode.id}-${id}`,
      source: contextNode.id,
      target: id,
      ...styleConfig,
      label: activeEdgeType,
    };

    setNodes((nds) => nds.concat(newNode));
    setEdges((eds) => eds.concat(newEdge));

    // Track locally
    onNodeAdded(newNode);
    onEdgeAdded(newEdge);

    handleCloseNodeMenu();
  }, [
    contextNode,
    activeEdgeType,
    setNodes,
    setEdges,
    nodeTypeStyles,
    getEdgeStyle,
    onNodeAdded,
    onEdgeAdded,
  ]);

  const handleDeleteNode = useCallback(() => {
    if (!contextNode) return;
    const connectedEdges = edges.filter(
      (e) => e.source === contextNode.id || e.target === contextNode.id,
    );
    const connectedEdgeIds = connectedEdges.map((e) => e.id);

    setNodes((nds) => nds.filter((n) => n.id !== contextNode.id));
    setEdges((eds) =>
      eds.filter(
        (e) => e.source !== contextNode.id && e.target !== contextNode.id,
      ),
    );

    // Track locally
    onNodeDeleted(contextNode.id, connectedEdgeIds);

    onNodeSelect(null, undefined);
    handleCloseNodeMenu();
  }, [contextNode, edges, setNodes, setEdges, onNodeSelect, onNodeDeleted]);

  // ─── Edge type change ───────────────────────────────────────

  const handleChangeEdgeType = (type: string) => {
    if (!selectedEdgeId) return;
    const styleConfig = getEdgeStyle(type);
    setEdges((eds) =>
      eds.map((e) =>
        e.id === selectedEdgeId ? { ...e, ...styleConfig, label: type } : e,
      ),
    );

    // Track locally
    onEdgeModified(selectedEdgeId, { label: type });

    handleCloseEdgeMenu();
  };

  // ─── Core actions ───────────────────────────────────────────

  const handleSave = useCallback(async () => {
    setIsLoading(true);
    try {
      const changes = localChangesRef.current;

      const payload = {
        addedNodes: changes.addedNodes.map((n) => ({
          id: n.id,
          label: n.data.label,
          type: n.type,
          properties: {
            name: n.data.label,
            stream: n.data.stream,
            domain: n.data.domain,
            desc: n.data.desc || n.data.description,
            docu_fil_id: n.data.docu_fil_id,
            chnk_id: n.data.chnk_id,
          },
        })),
        modifiedNodes: Array.from(changes.modifiedNodes.entries()).map(
          ([id, props]) => ({
            id,
            properties: props,
          }),
        ),
        deletedNodeIds: Array.from(changes.deletedNodeIds),
        addedEdges: changes.addedEdges.map((e) => ({
          source: e.source,
          target: e.target,
          label: e.label || 'PRECEDES',
        })),
        deletedEdgeIds: Array.from(changes.deletedEdgeIds),
        modifiedEdges: Array.from(changes.modifiedEdges.entries()).map(
          ([id, edgeData]) => ({
            id,
            label: edgeData.label || 'PRECEDES',
          }),
        ),
      };

      await graphService.saveGraphChanges(payload);

      showAlert('success', '', t('Graph changes saved successfully!'));

      // Clear local changes and refresh data
      clearLocalChanges();
      await onRefresh();
    } catch (error) {
      console.error('Failed to save graph changes:', error);
      showAlert(
        'error',
        '',
        t('Failed to save graph changes. Please try again.'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [clearLocalChanges, onRefresh, showAlert, t]);

  const handleExtract = useCallback(async () => {
    setIsLoading(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('Failed to refresh graph data:', error);
      showAlert(
        'info',
        '',
        t('Failed to refresh graph data. Please try again.'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [onRefresh, showAlert, t]);

  // Layout and render graph nodes and edges whenever visualizationData changes or tree check filters change
  React.useEffect(() => {
    if (!visualizationData) return;

    // 1. Build a map of all edges to check connectivity of non-tree nodes (e.g. rules, chunks, elements)
    const nodeConnections: Record<string, string[]> = {};
    const activeApiEdges = visualizationData.edges.filter(
      (e) => !localChangesRef.current.deletedEdgeIds.has(e.id),
    );
    const allActiveEdges = [
      ...activeApiEdges,
      ...localChangesRef.current.addedEdges,
    ];

    allActiveEdges.forEach((e) => {
      if (!nodeConnections[e.source]) nodeConnections[e.source] = [];
      if (!nodeConnections[e.target]) nodeConnections[e.target] = [];
      nodeConnections[e.source].push(e.target);
      nodeConnections[e.target].push(e.source);
    });

    // Helper to determine if a node should be visible
    const isNodeVisible = (nodeId: string) => {
      // If deleted, it's not visible
      if (localChangesRef.current.deletedNodeIds.has(nodeId)) return false;

      // If we don't have checked state loaded yet, show everything by default
      if (allTreeNodeIds.size === 0) return true;

      // If it exists in the tree, show it only if it is checked
      if (allTreeNodeIds.has(nodeId)) {
        return checkedNodeIds.has(nodeId);
      }

      // If it's a locally added node, it should be visible by default
      const isLocallyAdded = localChangesRef.current.addedNodes.some(
        (n) => n.id === nodeId,
      );
      if (isLocallyAdded) return true;

      // If it is not in the tree (e.g. rule, chunk), show it if it connects to at least one checked tree node
      const connections = nodeConnections[nodeId] || [];
      return connections.some((connId) => checkedNodeIds.has(connId));
    };

    // 2. Filter API nodes based on tree checked state and deletions
    const activeApiNodes = visualizationData.nodes.filter(
      (n) => !localChangesRef.current.deletedNodeIds.has(n.id),
    );
    const visibleApiNodes = activeApiNodes.filter((n) => isNodeVisible(n.id));

    // 3. Map API nodes to ReactFlow nodes
    const defaultStyle = nodeTypeStyles['process'] || {
      bg: '#ffffff',
      border: '2px solid #dde1f0',
    };

    const mappedApiNodes: Node[] = visibleApiNodes.map((n) => {
      let type = n.label.toLowerCase();
      if (type === 'element' || type === 'chunk') {
        type = 'process';
      }
      if (!['stream', 'module', 'process', 'rule', 'business'].includes(type)) {
        type = 'process';
      }
      const style = nodeTypeStyles[type] || defaultStyle;

      // Apply modifications if any
      const modifiedProps =
        localChangesRef.current.modifiedNodes.get(n.id) || {};
      const finalProperties = {
        ...n.properties,
        ...modifiedProps,
      };

      return {
        id: n.id,
        type,
        data: {
          ...finalProperties,
          label: finalProperties.name || n.label,
          code: finalProperties.code || finalProperties.id || '',
          stream: finalProperties.stream || '',
          type,
          nodeBgColor: style.bg,
          nodeBorder: style.border,
          nodeColor: style.color,
        },
        position: { x: Math.random() * 400, y: Math.random() * 400 },
      };
    });

    // 4. Map locally added nodes (they are always visible)
    const mappedAddedNodes: Node[] = localChangesRef.current.addedNodes.map(
      (n) => {
        const style = nodeTypeStyles[n.type] || defaultStyle;
        return {
          ...n,
          data: {
            ...n.data,
            nodeBgColor: style.bg,
            nodeBorder: style.border,
            nodeColor: style.color,
          },
        };
      },
    );

    const newNodes = [...mappedApiNodes, ...mappedAddedNodes];
    const visibleNodeIds = new Set(newNodes.map((n) => n.id));

    // 5. Map edges, keeping only those connecting visible nodes
    const mappedApiEdges = activeApiEdges
      .filter(
        (e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target),
      )
      .map((e) => {
        const edgeStyleConfig = getEdgeStyle(e.label);
        const modifications =
          localChangesRef.current.modifiedEdges.get(e.id) || {};
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          ...edgeStyleConfig,
          ...modifications,
        };
      });

    const mappedAddedEdges = localChangesRef.current.addedEdges
      .filter(
        (e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target),
      )
      .map((e) => {
        const edgeStyleConfig = getEdgeStyle(e.label || 'PRECEDES');
        return {
          ...e,
          ...edgeStyleConfig,
        };
      });

    const newEdges = [...mappedApiEdges, ...mappedAddedEdges];

    const direction = isMobile ? 'TB' : 'LR';
    const { nodes: layoutedNodes, edges: layoutedEdges } = onLayout(
      newNodes,
      newEdges,
      direction,
    );

    setNodes(layoutedNodes as Node[]);
    setEdges(layoutedEdges);

    window.requestAnimationFrame(() => {
      fitView({ padding: 0.2, duration: 800 });
    });
  }, [
    visualizationData,
    checkedNodeIds,
    allTreeNodeIds,
    isMobile,
    onLayout,
    setNodes,
    setEdges,
    fitView,
    nodeTypeStyles,
    getEdgeStyle,
    localChangesRef,
  ]);

  const handleTwoStepExecution = useCallback(() => {
    setIsExecutionModalOpen(true);
    setExecutionStep(1);

    setTimeout(() => setExecutionStep(2), 1500);
    setTimeout(() => setExecutionStep(3), 3000);
    setTimeout(() => setExecutionStep(4), 4500);

    setTimeout(async () => {
      setIsExecutionModalOpen(false);
      setExecutionStep(0);
      await handleExtract();
      showAlert(
        'info',
        '',
        t('Two-step LLM Mapping Execution completed successfully!'),
      );
    }, 5500);
  }, [handleExtract, showAlert, t]);

  const handleCreateNode = useCallback(() => {
    setIsLoading(true);
    const id = `n-${Date.now()}`;
    const randomValue = Math.floor(Math.random() * 101) - 50;
    const position = screenToFlowPosition({
      x: window.innerWidth / 2 - 45 + randomValue,
      y: window.innerHeight / 2 - 23 + randomValue,
    });
    const style = nodeTypeStyles['process'] || {
      bg: '#ffffff',
      border: '2px solid #dde1f0',
    };
    const newNode: Node = {
      id,
      type: 'process',
      data: {
        label: 'New Node',
        stream: '',
        type: 'process',
        domain: '',
        desc: 'New child node added via context menu.',
        nodeBgColor: style.bg,
        nodeBorder: style.border,
        nodeColor: style.color,
      },
      position,
    };

    requestAnimationFrame(() => {
      setNodes((nds) => nds.concat(newNode));
      onNodeAdded(newNode);
      setIsLoading(false);
    });
  }, [setNodes, screenToFlowPosition, nodeTypeStyles, onNodeAdded]);

  const onConnect = useCallback(
    (params: Connection) => {
      const styleConfig = getEdgeStyle(activeEdgeType);
      const newEdge: Edge = {
        id: `e-${params.source}-${params.target}-${Date.now()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle,
        targetHandle: params.targetHandle,
        ...styleConfig,
        label: activeEdgeType,
        animated: false,
      };

      setEdges((eds) => addEdge(newEdge, eds) as Edge[]);
      onEdgeAdded(newEdge);
    },
    [setEdges, activeEdgeType, getEdgeStyle, onEdgeAdded],
  );

  const handleLayout = useCallback(() => {
    const direction = isMobile ? 'TB' : 'LR';
    const { nodes: layoutedNodes, edges: layoutedEdges } = onLayout(
      nodes,
      edges,
      direction,
    );
    setNodes([...layoutedNodes] as Node[]);
    setEdges([...layoutedEdges]);

    // window.requestAnimationFrame(() => {
    //   fitView({ padding: 0.2, duration: 800 });
    // });
  }, [nodes, edges, onLayout, setNodes, setEdges, fitView, isMobile]);

  // ─── Click handlers ─────────────────────────────────────────

  const onNodeClick = useCallback(
    (_: unknown, node: Node) => {
      setSelectedNodeId(node.id);
      onNodeSelect(node, undefined);
    },
    [onNodeSelect],
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    handleCloseNodeMenu();
    onNodeSelect(null, undefined);
  }, [onNodeSelect]);

  // ─── Render ─────────────────────────────────────────────────

  return (
    <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edgesWithHighlight}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionLineStyle={getEdgeStyle(activeEdgeType).style}
        connectionLineType={
          edgeStyles[activeEdgeType]?.pathType === 'step'
            ? 'smoothstep'
            : ('simplebezier' as any)
        }
        fitView
        fitViewOptions={{ padding: 0.2 }}
        panOnDrag={true}
        selectionOnDrag={currentTool === 'select'}
        selectionMode={currentTool === 'select' ? 'full' : ('partial' as any)}
        zoomOnScroll={true}
        panOnScroll={false}
      >
        <Background color="#f8fafc" gap={10} />
        <Controls position={isMobile ? 'bottom-right' : 'bottom-left'} />

        {/* Toolbar — mobile bottom bar or desktop top-right */}
        <FlowToolbar
          isMobile={isMobile}
          isLoading={isLoading}
          onLayout={handleLayout}
          onExecute={handleTwoStepExecution}
          onOpenRules={() => setIsRulesModalOpen(true)}
          onCreateNode={handleCreateNode}
          onSave={handleSave}
        />
      </ReactFlow>

      {/* Legend */}
      <FlowLegend nodeTypeStyles={nodeTypeStyles} />

      {/* Edge Context Menu */}
      <EdgeContextMenu
        position={edgeMenuPosition}
        edgeStyles={edgeStyles}
        onClose={handleCloseEdgeMenu}
        onChangeType={handleChangeEdgeType}
      />

      {/* Node Context Menu */}
      <NodeContextMenu
        position={nodeMenuPosition}
        onClose={handleCloseNodeMenu}
        onEdit={handleEditNode}
        onAddChild={handleAddChildNode}
        onConnect={handleCloseNodeMenu}
        onDelete={handleDeleteNode}
      />

      {/* Two-Step LLM Pipeline Processing Dialog */}
      <LLMPipelineDialog
        open={isExecutionModalOpen}
        executionStep={executionStep}
      />

      {/* Mapping Rule Definitions Dialog */}
      <MappingRuleDefinitionsDialog
        open={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
      />
    </Box>
  );
};

export default FlowCanvas;
