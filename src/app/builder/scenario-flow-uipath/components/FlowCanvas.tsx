import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import ReactFlow, {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  useReactFlow,
  type NodeProps,
  type Node,
  Panel,
} from 'reactflow';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Edge } from '@xyflow/react';
import {
  CirclePlus,
  Hand,
  MousePointer2,
  Undo,
  Redo,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Database,
  ChevronDown,
  NotebookPen,
  Activity,
  Save,
  Sparkles,
  StickyNote,
  ArrowLeft,
  Play,
  Square,
  FileText,
  Trash2,
  Copy,
  Scissors,
  Clipboard,
  Trash,
  ArrowLeftToLine,
  ChevronsLeft,
  SendIcon,
  SquareActivity,
  PackageX,
} from 'lucide-react';

import {
  buildTopDownFlow,
  defaultEdgeOptions,
  getStartNode,
  lineColor,
  panelBorder,
  START_NODE_ID,
} from './BuildTopDownFlow';
import MessageNode from './nodes/MessageNode';
import BranchNode from './nodes/BranchNode';
import ApiNode from './nodes/ApiNode';
import FormNode from './nodes/FormNode';
import LinkNode from './nodes/LinkNode';
import IframeNode from './nodes/IframeNode';
import ScenarioNode from './nodes/ScenarioNode';
import SetSlotNode from './nodes/SetSlotNode';
import GroupNode from './nodes/GroupNode';
import { useBuilderStore, makeSnapshot, MOCK_UP_TREE_DATA } from '../../store';
// 클립보드 스토어
import { builderClipboardStore } from '../../store/builderClipboardStore';
import useBuilderHistoryStore from '../../store/historyStore';
import styles from './FlowCanvas.module.css';
import { builderExecutionStore } from '../../store/builderExecutionStore';
import { Scenario, TreeItem } from '../../types/types';
import { useBuilderExecution } from '../../components/controllers/hooks/useBuilderExecution';
import ChatbotSimulator from './modals/simulator/ChatbotSimulator';

import type {
  AddNodeData,
  BuilderEdge,
  BuilderNode,
  ContextMenuState,
  ExecutionFormElement,
  ExecutionFormOption,
  InsertTarget,
  NodeSize,
} from '../types';

import useAlert from '@/lib/hooks/useAlert';

// 노드 레이블 매핑
const nodeLabels = {
  message: '+ Message',
  form: '+ Form',
  branch: '+ Condition Branch',
  slotfilling: '+ SlotFilling',
  api: '+ API',
  llm: '+ LLM',
  setSlot: '+ Set Slot',
  delay: '+ Delay',
  fixedmenu: '+ Fixed Menu',
  link: '+ Link',
  toast: '+ Toast',
  iframe: '+ iFrame',
  scenario: '+ Scenario Group', // Scenario Group 버튼용
} as any;

function StartNode() {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        width: 230,
        border: `1px solid ${panelBorder}`,
        borderLeft: '3px solid #536675',
        bgcolor: '#fff',
        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
      }}
    >
      <Box
        sx={{
          height: 36,
          bgcolor: '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.25,
        }}
      >
        <Hand size={16} color="#536675" />
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#4c5964' }}>
          {t('Start')}
        </Typography>
      </Box>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </Box>
  );
}

function AddFlowNode({ data }: NodeProps<AddNodeData>) {
  return (
    <Box
      component="button"
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        data.onAdd(data.target);
      }}
      sx={{
        width: 30,
        height: 30,
        borderRadius: '50%',
        border: `1px solid ${lineColor}`,
        bgcolor: '#fff',
        color: '#596977',
        display: 'grid',
        placeItems: 'center',
        cursor: 'pointer',
        p: 0,
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
        '&:hover': {
          borderColor: '#0f6cbd',
          color: '#0f6cbd',
          bgcolor: '#f5fbff',
        },
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ opacity: 0, top: -2 }}
      />
      <CirclePlus size={16} />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ opacity: 0, bottom: -2 }}
      />
    </Box>
  );
}

const flowNodeTypes = {
  message: MessageNode,
  branch: BranchNode,
  api: ApiNode,
  form: FormNode,
  link: LinkNode,
  iframe: IframeNode,
  scenario: ScenarioNode,
  setSlot: SetSlotNode,
  selectionGroup: GroupNode,
  start: StartNode,
  add: AddFlowNode,
};

type FlowCanvasProps = {
  nodes: BuilderNode[];
  edges: BuilderEdge[];
  selectedNodeId?: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onOpenInsert: (target: InsertTarget) => void;
  addCanvasMemo?: (reactFlowWrapper: RefObject<HTMLDivElement | null>) => void;
  onViewportChange?: (viewport: { x: number; y: number; zoom: number }) => void;
  saveScenario?: (scenario: any) => void;
  onPlay?: (flag: boolean) => void;
};

function FlowCanvas({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  onOpenInsert,
  addCanvasMemo,
  onViewportChange,
  saveScenario,
  onPlay,
}: FlowCanvasProps) {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useAlert();
  const flowWrapperRef = useRef<HTMLDivElement | null>(null);
  const [nodeSizes, setNodeSizes] = useState<Record<string, NodeSize>>({});

  const {
    scenario,
    nodeColors,
    setSelectedNodeId,
    deleteNodesByIds,
    setNodes,
    setEdges,
    deleteNode,
    onNodesChange,
    onEdgesChange,
    // undo/redo 기능 추가
    undo,
    redo,
  } = useBuilderStore() as any;

  // undo/redo 기능 추가
  const canUndo = useBuilderHistoryStore((state) => state.past.length > 0);
  const canRedo = useBuilderHistoryStore((state) => state.future.length > 0);

  // 플레이 추가
  const {
    runBetweenStartAndAnchor,
    stopExecution,
    executionRunning,
    selectBranchReply,
    cancelBranchReplySelection,
    submitFormInput,
    cancelFormInput,
  } = useBuilderExecution({ nodes, edges } as any);

  const layoutStartNode = useMemo(
    () => getStartNode(nodes, edges, null),
    [edges, nodes],
  );
  const { displayNodes, displayEdges } = useMemo(
    () =>
      buildTopDownFlow({
        nodes,
        edges,
        startNode: layoutStartNode,
        nodeSizes,
        onOpenInsert,
      }),
    [edges, nodeSizes, nodes, onOpenInsert, layoutStartNode],
  );

  const selectedNodes = useMemo(
    () =>
      displayNodes.map((node) => ({
        ...node,
        selected: node.id === selectedNodeId,
      })),
    [displayNodes, selectedNodeId],
  );

  const measureNodeSizes = useCallback(() => {
    const wrapper = flowWrapperRef.current;
    if (!wrapper) return;

    const nextSizes: Record<string, NodeSize> = {};
    const realNodeIds = new Set([
      START_NODE_ID,
      ...nodes.map((node) => node.id),
    ]);

    wrapper
      .querySelectorAll<HTMLElement>('.react-flow__node')
      .forEach((element) => {
        const nodeId = element.getAttribute('data-id');
        if (!nodeId || !realNodeIds.has(nodeId)) return;

        const width = Math.round(element.offsetWidth);
        const height = Math.round(element.offsetHeight);
        if (width > 0 && height > 0) {
          nextSizes[nodeId] = { width, height };
        }
      });

    setNodeSizes((prev) => {
      const prevKeys = Object.keys(prev);
      const nextKeys = Object.keys(nextSizes);
      const isSame =
        prevKeys.length === nextKeys.length &&
        nextKeys.every(
          (key) =>
            prev[key]?.width === nextSizes[key].width &&
            prev[key]?.height === nextSizes[key].height,
        );

      return isSame ? prev : nextSizes;
    });
  }, [nodes]);

  useEffect(() => {
    const wrapper = flowWrapperRef.current;
    if (!wrapper) return;

    const frame = window.requestAnimationFrame(measureNodeSizes);
    const observer = new ResizeObserver(measureNodeSizes);

    wrapper
      .querySelectorAll<HTMLElement>('.react-flow__node')
      .forEach((element) => observer.observe(element));

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [measureNodeSizes, selectedNodes]);

  // =============================================================================
  // right click menu
  // =============================================================================
  // 클립보드
  const copySelection = builderClipboardStore((state) => state.copySelection);
  const cutSelection = builderClipboardStore((state) => state.cutSelection);
  const pasteClipboard = builderClipboardStore((state) => state.pasteClipboard);
  const clipboard = builderClipboardStore((state) => state.clipboard);

  const pushHistory = useCallback(() => {
    useBuilderHistoryStore
      .getState()
      .push(makeSnapshot(useBuilderStore.getState()));
  }, []);

  const { getNodes, project, setCenter } = useReactFlow();
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    open: false,
    x: 0,
    y: 0,
    target: null,
  });
  const MENU_WIDTH = 220;
  const MENU_HEIGHTS = {
    pane: 350,
    node: 56,
    edge: 56,
  } as const;
  const MENU_GAP = 8;

  const getSafeMenuPosition = (
    clientX: number,
    clientY: number,
    menuType: 'pane' | 'node' | 'edge',
  ) => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const menuHeight = MENU_HEIGHTS[menuType];

    let x = clientX;
    let y = clientY;

    if (x + MENU_WIDTH + MENU_GAP > viewportWidth) {
      x = viewportWidth - MENU_WIDTH - MENU_GAP;
    }

    if (y + menuHeight + MENU_GAP > viewportHeight) {
      y = viewportHeight - menuHeight - MENU_GAP;
    }

    x = Math.max(MENU_GAP, x);
    y = Math.max(MENU_GAP, y);

    return { x, y };
  };

  const closeContextMenu = () => {
    setContextMenu({
      open: false,
      x: 0,
      y: 0,
      target: null,
    });
  };

  const handlePaneContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();

    const clearedEdges: Edge<any>[] = edges.map((edge: any) => ({
      ...edge,
      selected: false,
    }));

    const { x, y } = getSafeMenuPosition(event.clientX, event.clientY, 'pane');
    const bounds = flowWrapperRef.current?.getBoundingClientRect();
    const flowPosition = bounds
      ? project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        })
      : null;

    setSelectedNodeId(null);
    onPlay?.(false);
    // setEdges(clearedEdges);

    setContextMenu({
      open: true,
      x,
      y,
      flowPosition,
      target: { type: 'pane' },
    });
  };

  const handleNodeContextMenu = (event: React.MouseEvent, node: Node<any>) => {
    event.preventDefault();
    event.stopPropagation();

    const clearedEdges: Edge<any>[] = edges.map((edge: any) => ({
      ...edge,
      selected: false,
    }));

    const { x, y } = getSafeMenuPosition(event.clientX, event.clientY, 'node');
    const bounds = flowWrapperRef.current?.getBoundingClientRect();
    const flowPosition = bounds
      ? project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        })
      : null;

    setSelectedNodeId(node.id);
    onPlay?.(false);
    // setEdges(clearedEdges);

    setContextMenu({
      open: true,
      x,
      y,
      flowPosition,
      target: { type: 'node', id: node.id },
    });
  };

  // 선택 대상 계산 helper
  const getTargetNodeIdsForContextMenu = useCallback(
    (targetNodeId?: string) => {
      const selectedIds = nodes
        .filter((node: any) => node.selected)
        .map((node: any) => node.id);

      if (!targetNodeId) return selectedIds;

      if (selectedIds.includes(targetNodeId)) {
        return selectedIds;
      }

      return [targetNodeId];
    },
    [nodes],
  );

  // 노드 우클릭 메뉴 액션
  const handleContextCopyNodes = useCallback(
    (targetNodeId: string) => {
      const targetIds = getTargetNodeIdsForContextMenu(targetNodeId);

      copySelection({
        nodes,
        edges,
        selectedNodeIds: targetIds,
      });

      closeContextMenu();
    },
    [copySelection, edges, getTargetNodeIdsForContextMenu, nodes],
  );

  const handleContextCutNodes = useCallback(
    (targetNodeId: string) => {
      const targetIds = getTargetNodeIdsForContextMenu(targetNodeId);

      cutSelection({
        nodes,
        edges,
        selectedNodeIds: targetIds,
        deleteNodesByIds,
      });

      closeContextMenu();
    },
    [
      cutSelection,
      deleteNodesByIds,
      edges,
      getTargetNodeIdsForContextMenu,
      nodes,
    ],
  );

  const handleContextPaste = useCallback(
    (pastePosition?: { x: number; y: number } | null) => {
      pasteClipboard({
        nodes,
        edges,
        setNodes,
        setEdges,
        pushHistory,
        pastePosition,
        appendToLastNode: true,
      });

      closeContextMenu();
    },
    [edges, nodes, pasteClipboard, pushHistory, setEdges, setNodes],
  );
  // =============================================================================

  // =============================================================================
  // 캔버스 상단 메뉴
  // =============================================================================
  // 캔버스 노드 검색 기능
  const [searchType, setSearchType] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  // 캔버스 패널 접기/펼치기 상태
  const [isCanvasPanelCollapsed, setIsCanvasPanelCollapsed] = useState(false);
  const [canvasPanelHeight, setCanvasPanelHeight] = useState(0);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const resetExecution = builderExecutionStore((state) => state.resetExecution);
  // 에뮬 실행 여부
  const [isSimulatorVisible, setIsSimulatorVisible] = useState(false);
  const [isSimulatorExpanded, setIsSimulatorExpanded] = useState(false);
  // 에뮬 실행 데이터 표시 패널 상태 ( 캔버스 패널 height 조정 위해 별도 상태로 분리 )
  const [isSlotDisplayVisible, setIsSlotDisplayVisible] = useState(false);

  // =============================================================================

  // =============================================================================
  // 노드 검색 기능
  // =============================================================================
  const getNodeSearchText = useCallback((node: any) => {
    const data = node?.data ?? {};

    switch (node.type) {
      case 'message':
        return [data.content];
      case 'form':
        return [data.title];
      case 'slotfilling':
        return [data.content, data.slot];
      case 'api':
        return [
          data.url,
          ...(Array.isArray(data.apis)
            ? data.apis.map((api: any) => api?.name)
            : []),
        ];
      case 'branch':
        return Array.isArray(data.replies)
          ? data.replies.map((reply: any) => reply?.display)
          : [];
      case 'link':
        return [data.display, data.content];
      case 'llm':
        return [data.prompt];
      case 'toast':
        return [data.message];
      case 'iframe':
        return [data.url];
      case 'scenario':
        return [data.label];
      case 'selectionGroup':
        return [data.label, data.title];
      case 'setSlot':
        return Array.isArray(data.assignments)
          ? data.assignments.flatMap((item: any) => [item?.key, item?.value])
          : [];
      case 'delay':
        return [String(data.duration ?? '')];
      default:
        return [];
    }
  }, []);

  const filteredSearchResults = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return [];

    return nodes.filter((node: any) => {
      const typeMatched = searchType === 'all' || node.type === searchType;
      if (!typeMatched) return false;

      const text = getNodeSearchText(node)
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return text.includes(keyword);
    });
  }, [nodes, searchType, searchKeyword, getNodeSearchText]);

  const getAbsoluteNodePosition = (node: any, allNodes: any[]) => {
    let x = node.position.x;
    let y = node.position.y;
    let current = node;

    while (current.parentNode) {
      const parent = allNodes.find((n: any) => n.id === current.parentNode);
      if (!parent) break;
      x += parent.position.x;
      y += parent.position.y;
      current = parent;
    }

    return { x, y };
  };

  const focusNode = useCallback(
    (targetNode: any) => {
      if (!targetNode) return;

      setSelectedNodeId(targetNode.id);
      setNodes(
        nodes.map((node: any) => ({
          ...node,
          selected: node.id === targetNode.id,
        })),
      );

      const abs = getAbsoluteNodePosition(targetNode, nodes);
      const width = Number(targetNode.width ?? targetNode.style?.width ?? 250);
      const height = Number(
        targetNode.height ?? targetNode.style?.height ?? 150,
      );

      setCenter(abs.x + width / 2, abs.y + height / 2, {
        zoom: 1.1,
        duration: 500,
      });
    },
    [nodes, setNodes, setSelectedNodeId, setCenter],
  );
  // =============================================================================

  // =============================================================================
  // play 실행 영역
  // =============================================================================

  const pendingBranchSelection = builderExecutionStore(
    (state) => state.pendingBranchSelection,
  );
  const pendingFormInput = builderExecutionStore(
    (state) => state.pendingFormInput,
  );
  const [executionFormValues, setExecutionFormValues] = useState<
    Record<string, unknown>
  >({});

  const normalizeExecutionFormOption = (
    option: ExecutionFormOption,
    index: number,
  ) => {
    if (typeof option === 'object' && option !== null) {
      const value = String(option.value ?? option.label ?? index);
      return {
        value,
        label: String(option.label ?? option.value ?? value),
      };
    }

    const value = String(option ?? index);
    return {
      value,
      label: value,
    };
  };

  const getExecutionElementKey = (
    element: ExecutionFormElement,
    index: number,
  ) =>
    element.name?.trim() ||
    element.id ||
    `${element.type || 'element'}-${index}`;

  const getGridDisplayColumns = (
    element: ExecutionFormElement,
    rows: Record<string, unknown>[],
  ) => {
    const sourceColumns =
      element.displayKeys && element.displayKeys.length > 0
        ? element.displayKeys
        : Object.keys(rows[0] || {});

    const columns = sourceColumns
      .map((column) => {
        if (typeof column === 'string') {
          return { key: column, label: column };
        }

        if (column?.key) {
          return { key: column.key, label: column.label || column.key };
        }

        return null;
      })
      .filter(Boolean) as Array<{ key: string; label: string }>;

    if (!element.hideNullColumns) return columns;

    return columns.filter((column) =>
      rows.some((row) => {
        const value = row[column.key];
        return value !== null && value !== undefined && value !== '';
      }),
    );
  };

  const updateExecutionFormCheckbox = useCallback(
    (name: string, value: string, checked: boolean) => {
      setExecutionFormValues((prev) => {
        const current = Array.isArray(prev[name]) ? prev[name] : [];
        return {
          ...prev,
          [name]: checked
            ? [...current, value]
            : current.filter((item) => item !== value),
        };
      });
    },
    [],
  );

  const updateExecutionFormValue = useCallback(
    (name: string, value: unknown) => {
      setExecutionFormValues((prev) => ({
        ...prev,
        [name]: value,
      }));
    },
    [],
  );

  // =============================================================================

  // =============================================================================
  // canvas events 영역
  // =============================================================================

  const handleNodesChange = useCallback(
    (changes: any[]) => {
      onPlay?.(false);
      const realNodeIds = new Set(nodes.map((node) => node.id));

      const realChanges = changes.filter((change) =>
        realNodeIds.has(change.id),
      );

      if (realChanges.length > 0) {
        onNodesChange(realChanges);
      }
    },
    [nodes, onNodesChange],
  );

  const handleEdgesChange = useCallback(
    (changes: any[]) => {
      const realEdgeIds = new Set(edges.map((edge) => edge.id));

      const realChanges = changes.filter((change) =>
        realEdgeIds.has(change.id),
      );

      if (realChanges.length > 0) {
        onEdgesChange(realChanges);
      }
    },
    [edges, onEdgesChange],
  );

  // =============================================================================

  return (
    <>
      <Box
        ref={flowWrapperRef}
        sx={{ flex: 1, minWidth: 0, minHeight: 0, bgcolor: '#f7fafc' }}
      >
        <ReactFlow
          nodes={selectedNodes}
          edges={displayEdges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          nodeTypes={flowNodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          // fitView
          defaultViewport={{ x: 80, y: 120, zoom: 0.65 }}
          fitViewOptions={{ padding: 0.6 }}
          minZoom={0.4}
          maxZoom={1.4}
          onPaneClick={() => {
            onSelectNode(null);
            onPlay?.(false);
            closeContextMenu();
          }}
          onNodeClick={(_, node) => {
            closeContextMenu();

            if (node.type === 'add' || node.type === 'start') return;
            onSelectNode(node.id);
          }}
          // 마우스 우클릭 메뉴 custom 수정
          onPaneContextMenu={handlePaneContextMenu}
          onMove={(_, nextViewport) => onViewportChange?.(nextViewport)}
          onNodeContextMenu={handleNodeContextMenu}
          // onEdgeContextMenu={handleEdgeContextMenu}
        >
          <Background color="#d9e1e8" gap={18} size={1} />
          <MiniMap
            nodeColor={(n: unknown) =>
              (n as { type: string }).type in nodeColors
                ? nodeColors[(n as { type: string }).type]
                : '#ddd'
            }
            nodeStrokeWidth={3}
            zoomable
            pannable
          />
          <Controls showInteractive={false} />

          <Panel position="top-left">
            <div
              ref={searchPanelRef}
              className={`${styles.searchPanel} ${
                isCanvasPanelCollapsed ? styles.searchPanelCollapsed : ''
              }`}
            >
              <div className={styles.searchTopRow}>
                <div className={styles.toolRow}>
                  <button
                    type="button"
                    onClick={undo}
                    title={`${t('Undo')} (Ctrl/Cmd+Z)`}
                    className={styles.toolButton}
                    disabled={!canUndo}
                  >
                    <Undo size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={redo}
                    title={`${t('Redo')} (Ctrl+Y, Cmd+Shift+Z)`}
                    className={styles.toolButton}
                    disabled={!canRedo}
                  >
                    <Redo size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      // console.log('save memo panel data ======> ', memos);
                      // console.log('save memo node data ======> ', memoNodes);
                      // console.log('save scenario data ======> ', scenario);
                      const confirmed = await showConfirm(
                        `${t('save')}`,
                        `${t('Do you want to save the Scenario?')}`,
                      );
                      if (!confirmed) return;
                      resetExecution();
                      saveScenario?.(scenario);
                    }}
                    title={`${t('Commit & Save Scenario')}`}
                    className={styles.toolButton}
                  >
                    <Save size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const confirmed = await showConfirm(
                        `${t('push')}`,
                        `${t('Do you want to push the Scenario?')}`,
                      );
                      if (!confirmed) return;
                      // const payload = {
                      //   ...scenario,
                      //   version_yn: true,
                      // };
                      resetExecution();
                      // saveScenario?.(payload);
                    }}
                    title={t('Push Scenario')}
                    className={styles.toolButton}
                  >
                    <SendIcon size={18} />
                  </button>

                  <div
                    style={{
                      margin: '0 4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    |
                  </div>

                  <button
                    type="button"
                    title={t('Show chatbot simulator')}
                    onClick={() => {
                      // 시뮬레이터 토글
                      setIsSimulatorVisible((prev) => !prev);
                    }}
                    className={`${styles.toolButton} ${isSimulatorVisible ? styles.toolButtonActive : ''}`}
                  >
                    <Sparkles size={18} />
                  </button>

                  <div
                    style={{
                      margin: '0 4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    |
                  </div>

                  <button
                    type="button"
                    title={t('Run from Start to Anchor')}
                    onClick={() => {
                      // console.log('=========================> ', nodes);
                      setIsSlotDisplayVisible(true);
                      onPlay?.(true);
                      runBetweenStartAndAnchor();
                    }}
                    className={`${styles.toolButton} ${executionRunning ? styles.toolButtonActive : ''}`}
                    disabled={executionRunning}
                  >
                    <Play size={18} />
                  </button>

                  <button
                    type="button"
                    title={t('Stop execution')}
                    onClick={() => stopExecution()}
                    className={styles.toolButton}
                    disabled={!executionRunning}
                  >
                    <Square size={18} />
                  </button>

                  <button
                    type="button"
                    title={t('Current Values')}
                    onClick={() => onPlay?.(true)}
                    className={styles.toolButton}
                  >
                    <FileText size={18} />
                  </button>

                  <div
                    style={{
                      margin: '0 4px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    |
                  </div>
                </div>

                <div className={styles.searchRow}>
                  <FormControl size="small">
                    <Select
                      value={searchType}
                      onChange={(e) => setSearchType(e.target.value)}
                      className={styles.searchSelect} // 기존 스타일 유지
                      sx={{
                        height: '40px',
                        backgroundColor: '#fff',
                        fontSize: '12px',
                        '& .MuiSelect-select': {
                          paddingTop: '0px',
                          paddingBottom: '0px',
                          display: 'flex',
                          alignItems: 'center',
                        },
                      }}
                      // MenuProps를 통해 렌더링 위치를 강제로 body에 고정
                      MenuProps={{
                        disablePortal: false,
                      }}
                    >
                      <MenuItem value="all" sx={{ fontSize: '12px' }}>
                        {t('All')}
                      </MenuItem>
                      {MOCK_UP_TREE_DATA[0].children.map((item: TreeItem) => (
                        <MenuItem
                          key={item.id}
                          value={item.id}
                          sx={{ fontSize: '12px' }}
                        >
                          {item.id}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <input
                    className={styles.searchInput}
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder={t('Search node message text')}
                  />
                </div>

                <button
                  type="button"
                  title={
                    isCanvasPanelCollapsed
                      ? `${t('Show canvas panel')}`
                      : `${t('Hide canvas panel')}`
                  }
                  onClick={() => setIsCanvasPanelCollapsed((prev) => !prev)}
                  className={`${styles.toolButton} ${styles.panelToggleButton}`}
                >
                  {isCanvasPanelCollapsed ? (
                    <ChevronRight size={18} />
                  ) : (
                    <ChevronLeft size={18} />
                  )}
                </button>
              </div>

              {!isCanvasPanelCollapsed && filteredSearchResults.length > 0 && (
                <div className={styles.searchResults}>
                  {filteredSearchResults.map((node: any) => (
                    <div
                      key={node.id}
                      className={styles.searchResultCard}
                      onClick={() => focusNode(node)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          focusNode(node);
                        }
                      }}
                    >
                      <div className={styles.searchResultHeader}>
                        <div className={styles.searchResultType}>
                          {nodeLabels[node.type]?.replace('+ ', '') ||
                            node.type}
                        </div>
                        <div className={styles.searchResultId}>{node.id}</div>
                      </div>

                      <div className={styles.searchResultText}>
                        {getNodeSearchText(node).filter(Boolean).join(' ') ||
                          '(empty)'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Panel>
        </ReactFlow>

        {/* 캔버스 마우스 우클릭 메뉴 */}
        {contextMenu.open && contextMenu.target?.type === 'pane' && (
          <div
            className={styles.layerMenu}
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              type="button"
              className={`${styles.layerMenuItem} ${!clipboard ? styles.layerMenuItemDisabled : ''}`}
              onClick={() => {
                handleContextPaste(contextMenu.flowPosition ?? null);
              }}
              disabled={!clipboard}
            >
              <Clipboard size={16} className={styles.layerMenuIcon} />
              <span>{t('Paste')}</span>
            </button>

            <div className={styles.layerMenuDivider} />

            <button
              type="button"
              className={styles.layerMenuItem}
              onClick={() => {
                setContextMenu({ open: false, x: 0, y: 0, target: 'pane' });
                addCanvasMemo?.(flowWrapperRef);
              }}
            >
              <StickyNote size={16} className={styles.layerMenuIcon} />
              <span>{t('Add Memo')}</span>
            </button>

            <div className={styles.layerMenuDivider} />

            <button
              type="button"
              className={styles.layerMenuItem}
              onClick={() => {
                closeContextMenu();
                // goList();
              }}
            >
              <PackageX size={16} className={styles.layerMenuIcon} />
              <span>{t('Close')}</span>
            </button>
          </div>
        )}

        {/* 노드 우클릭 */}
        {contextMenu.open && contextMenu.target?.type === 'node' && (
          <div
            className={styles.layerMenu}
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              type="button"
              className={styles.layerMenuItem}
              onClick={() => handleContextCopyNodes(contextMenu.target.id)}
            >
              <Copy size={16} className={styles.layerMenuIcon} />
              <span>{t('Copy Node')}</span>
            </button>

            <button
              type="button"
              className={styles.layerMenuItem}
              onClick={() => handleContextCutNodes(contextMenu.target.id)}
            >
              <Scissors size={16} className={styles.layerMenuIcon} />
              <span>{t('Cut Node')}</span>
            </button>

            <button
              type="button"
              className={`${styles.layerMenuItem} ${!clipboard ? styles.layerMenuItemDisabled : ''}`}
              onClick={() =>
                handleContextPaste(contextMenu.flowPosition ?? null)
              }
              disabled={!clipboard}
            >
              <Clipboard size={16} className={styles.layerMenuIcon} />
              <span>{t('Paste')}</span>
            </button>

            <div className={styles.layerMenuDivider} />

            <button
              type="button"
              className={styles.layerMenuItem}
              onClick={() => {
                deleteNode(contextMenu.target.id);
                closeContextMenu();
              }}
            >
              <Trash size={16} className={styles.layerMenuIcon} />
              <span>{t('Delete Node')}</span>
            </button>
          </div>
        )}

        {/* 모달 팝업 ==================================================================== */}
        {/* play 시 branch node type 모달 */}
        <Dialog
          open={!!pendingBranchSelection}
          onClose={cancelBranchReplySelection}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            {t('Select Branch')}
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
              {pendingBranchSelection?.title ||
                t('Please select the flow that you want to proceed with.')}
            </Typography>
            <Stack spacing={1.5}>
              {pendingBranchSelection?.replies.map((reply: any) => (
                <Button
                  key={reply.value}
                  fullWidth
                  variant="outlined"
                  onClick={() => selectBranchReply(reply.value)}
                  sx={{
                    justifyContent: 'flex-start',
                    py: 1.5,
                    px: 2,
                    textAlign: 'left',
                    borderColor: 'divider',
                    '&:hover': {
                      bgcolor: 'primary.light',
                      color: 'primary.contrastText',
                    },
                  }}
                >
                  {reply.display}
                </Button>
              ))}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={cancelBranchReplySelection} color="inherit">
              {t('Cancel')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* play form input modal */}
        <Dialog
          open={!!pendingFormInput}
          onClose={cancelFormInput}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            {pendingFormInput?.title || t('Form input')}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} sx={{ py: 0.5 }}>
              {(
                pendingFormInput?.elements as ExecutionFormElement[] | undefined
              )
                ?.filter(Boolean)
                .map((element, elementIndex) => {
                  const elementName = getExecutionElementKey(
                    element,
                    elementIndex,
                  );
                  const label =
                    element.label ||
                    element.name ||
                    element.type ||
                    `Element ${elementIndex + 1}`;
                  const value = executionFormValues[elementName];
                  const slotValue = element.optionsSlot
                    ? pendingFormInput?.slots?.[element.optionsSlot]
                    : undefined;

                  if (element.type === 'checkbox') {
                    const options =
                      Array.isArray(slotValue) && slotValue.length > 0
                        ? (slotValue as ExecutionFormOption[])
                        : element.options || [];
                    const checkedValues = Array.isArray(value) ? value : [];

                    return (
                      <Box key={element.id || element.name}>
                        <Typography
                          variant="subtitle2"
                          sx={{ mb: 0.75, fontWeight: 600 }}
                        >
                          {label}
                        </Typography>
                        <Stack spacing={0.5}>
                          {options.length === 0 && (
                            <Typography
                              variant="body2"
                              sx={{ color: 'text.secondary' }}
                            >
                              {t('No options')}
                            </Typography>
                          )}
                          {options.map((option, index: number) => {
                            const { value: optionValue, label: optionLabel } =
                              normalizeExecutionFormOption(option, index);

                            return (
                              <FormControlLabel
                                key={`${elementName}-${optionValue || index}`}
                                control={
                                  <Checkbox
                                    checked={checkedValues.includes(
                                      optionValue,
                                    )}
                                    onChange={(event) =>
                                      updateExecutionFormCheckbox(
                                        elementName,
                                        optionValue,
                                        event.target.checked,
                                      )
                                    }
                                    size="small"
                                  />
                                }
                                label={optionLabel}
                                sx={{
                                  m: 0,
                                  '& .MuiFormControlLabel-label': {
                                    fontSize: 14,
                                  },
                                }}
                              />
                            );
                          })}
                        </Stack>
                      </Box>
                    );
                  }

                  if (element.type === 'dropbox') {
                    const options =
                      Array.isArray(slotValue) && slotValue.length > 0
                        ? (slotValue as ExecutionFormOption[])
                        : element.options || [];

                    return (
                      <FormControl
                        key={element.id || element.name}
                        fullWidth
                        size="small"
                      >
                        <InputLabel>{label}</InputLabel>
                        <Select
                          label={label}
                          value={String(value ?? '')}
                          onChange={(event) =>
                            updateExecutionFormValue(
                              elementName,
                              event.target.value,
                            )
                          }
                        >
                          <MenuItem value="">
                            <em>{t('Select')}</em>
                          </MenuItem>
                          {options.map((option, index: number) => {
                            const { value: optionValue, label: optionLabel } =
                              normalizeExecutionFormOption(option, index);

                            return (
                              <MenuItem
                                key={`${optionValue || index}`}
                                value={optionValue}
                              >
                                {optionLabel}
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                    );
                  }

                  if (element.type === 'grid') {
                    const slotGridData = Array.isArray(slotValue)
                      ? slotValue
                      : null;
                    const gridData =
                      slotGridData && slotGridData.length > 0
                        ? slotGridData
                        : element.data || [];
                    const objectRows = gridData.filter(
                      (row): row is Record<string, unknown> =>
                        typeof row === 'object' &&
                        row !== null &&
                        !Array.isArray(row),
                    );
                    const hasObjectRows =
                      objectRows.length > 0 &&
                      objectRows.length === gridData.length;

                    if (hasObjectRows) {
                      const columns = getGridDisplayColumns(
                        element,
                        objectRows,
                      );

                      return (
                        <Box key={element.id || elementName}>
                          <Typography
                            variant="subtitle2"
                            sx={{ mb: 0.75, fontWeight: 600 }}
                          >
                            {t(label)}
                          </Typography>
                          <Box sx={{ overflowX: 'auto' }}>
                            <Box
                              component="table"
                              sx={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                '& th, & td': {
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  px: 1,
                                  py: 0.75,
                                  fontSize: 13,
                                  textAlign: 'left',
                                },
                                '& th': {
                                  bgcolor: 'grey.50',
                                  fontWeight: 700,
                                },
                              }}
                            >
                              <thead>
                                <tr>
                                  {columns.map((column) => (
                                    <th key={column.key}>{column.label}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {objectRows.map((row, rowIndex) => (
                                  <tr key={`${elementName}-${rowIndex}`}>
                                    {columns.map((column) => (
                                      <td key={column.key}>
                                        {String(row[column.key] ?? '')}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </Box>
                          </Box>
                        </Box>
                      );
                    }

                    const rows = element.rows || 2;
                    const columns = element.columns || 2;
                    const flatGridData = gridData.flatMap((item) =>
                      Array.isArray(item) ? item : [item],
                    );

                    return (
                      <Box key={element.id || elementName}>
                        <Typography
                          variant="subtitle2"
                          sx={{ mb: 0.75, fontWeight: 600 }}
                        >
                          {t(label)}
                        </Typography>
                        <Box sx={{ overflowX: 'auto' }}>
                          <Box
                            component="table"
                            sx={{
                              width: '100%',
                              borderCollapse: 'collapse',
                              '& td': {
                                border: '1px solid',
                                borderColor: 'divider',
                                px: 1,
                                py: 0.75,
                                fontSize: 13,
                                minWidth: 80,
                              },
                            }}
                          >
                            <tbody>
                              {Array.from({ length: rows }).map(
                                (_, rowIndex) => (
                                  <tr key={`${elementName}-${rowIndex}`}>
                                    {Array.from({ length: columns }).map(
                                      (__, columnIndex) => {
                                        const cellIndex =
                                          rowIndex * columns + columnIndex;
                                        return (
                                          <td key={columnIndex}>
                                            {String(
                                              flatGridData[cellIndex] ?? '',
                                            )}
                                          </td>
                                        );
                                      },
                                    )}
                                  </tr>
                                ),
                              )}
                            </tbody>
                          </Box>
                        </Box>
                      </Box>
                    );
                  }

                  return (
                    <TextField
                      key={element.id || elementName}
                      fullWidth
                      size="small"
                      label={label}
                      type={element.type === 'date' ? 'date' : 'text'}
                      value={String(value ?? '')}
                      placeholder={t('element.placeholder') || ''}
                      onChange={(event) =>
                        updateExecutionFormValue(
                          elementName,
                          event.target.value,
                        )
                      }
                      InputLabelProps={
                        element.type === 'date' ? { shrink: true } : undefined
                      }
                    />
                  );
                })}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={cancelFormInput} color="inherit">
              {t('Cancel')}
            </Button>
            <Button
              variant="contained"
              onClick={() => submitFormInput(executionFormValues)}
            >
              {t('Submit')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ======================================================================================== */}
      </Box>
      <ChatbotSimulator
        nodes={nodes}
        edges={edges}
        isVisible={isSimulatorVisible}
        isExpanded={isSimulatorExpanded}
        setIsExpanded={setIsSimulatorExpanded}
        onClose={() => {
          setIsSimulatorVisible(false);
          setIsSimulatorExpanded(false);
        }}
      />
    </>
  );
}

export default FlowCanvas;
