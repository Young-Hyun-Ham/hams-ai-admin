/* eslint-disable jsx-a11y/no-static-element-interactions */

'use client';

import { useTranslation } from 'react-i18next';

import { getSafeUUID } from '@/app/builder/utils/util';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import ReactFlow, {
  Controls,
  useReactFlow,
  MiniMap,
  Background,
  MarkerType,
  Panel,
  SelectionMode,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  Button,
  Typography,
  Stack,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { ReactFlowProvider } from 'reactflow';
import {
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
} from 'lucide-react';

import useBuilderHistoryStore from '../../store/historyStore';
import {
  useBuilderStore,
  ALL_NODE_TYPES,
  makeSnapshot,
  MOCK_UP_TREE_DATA,
} from '../../store/index';
import styles from '../../components/Detail.module.css';
import MessageNode from '../../components/nodes/MessageNode';
import BranchNode from '../../components/nodes/BranchNode';
import SlotFillingNode from '../../components/nodes/SlotFillingNode';
import ApiNode from '../../components/nodes/ApiNode';
import FormNode from '../../components/nodes/FormNode';
import FixedMenuNode from '../../components/nodes/FixedMenuNode';
import LinkNode from '../../components/nodes/LinkNode';
import LlmNode from '../../components/nodes/LlmNode';
import ToastNode from '../../components/nodes/ToastNode';
import IframeNode from '../../components/nodes/IframeNode';
import ScenarioNode from '../../components/nodes/ScenarioNode';
import SetSlotNode from '../../components/nodes/SetSlotNode';
import DelayNode from '../../components/nodes/DelayNode';
import GroupNode from '../../components/nodes/GroupNode';
import SlotDisplay from '../../components/SlotDisplay';
import NodeController from '../../components/NodeController';
import NodesTreeUI from '../../components/NodesTreeUI';
import ChatbotSimulator from '../../components/ChatbotSimulator';

import '@reactflow/node-resizer/dist/style.css';
import CustomOrthogonalEdge from '../../components/edges/CustomOrthogonalEdge';

// 플레이(실행) 스토어
import { useBuilderExecution } from '../../components/controllers/hooks/useBuilderExecution';
import { builderExecutionStore } from '../../store/builderExecutionStore';
// 클립보드 스토어
import { builderClipboardStore } from '../../store/builderClipboardStore';
import MemoPad from '../../components/MemoPad';
import CanvasMemoLayer from '../../components/CanvasMemoLayer';
import { MemoCanvasItem } from '../../components/CanvasMemoItem';
import ScenarioGroupModal from '../../components/modals/ScenarioGroupModal';
import ScenarioNodesSettingModal from '../../components/modals/ScenarioNodesSettingModal';
import LogPreview from '../../components/modals/LogPreview';
import { Scenario, TreeItem } from '../../types/types';

import type { Edge, Node } from 'reactflow';

import { COLORS } from '@/lib/constants/color';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';
import {
  mapResponseToTargetElement,
  parseOptionalParameter,
} from '@/app/builder/form-builder/components/CustomElementPropertyEditor';

const DEFAULT_FORM_API_HEADERS = `{
  "Content-Type":"application/json",
  "Accept":"application/json",
  "X-API-KEY":"6458f478e47abbea0079a1fe7e5f1417",
  "X-TEN-ID":"2000"
}`;

const nodeTypes = {
  message: MessageNode,
  branch: BranchNode,
  slotfilling: SlotFillingNode,
  api: ApiNode,
  form: FormNode,
  fixedmenu: FixedMenuNode,
  link: LinkNode,
  llm: LlmNode,
  toast: ToastNode,
  iframe: IframeNode,
  scenario: ScenarioNode,
  setSlot: SetSlotNode,
  delay: DelayNode,
  selectionGroup: GroupNode,
} as const;

const edgeTypes = {
  orthogonal: CustomOrthogonalEdge,
};

// 💡 [추가] 노드 레이블 매핑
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

type ToolMode = 'pan' | 'select';

type LayerMenuState = {
  open: boolean;
  x: number;
  y: number;
};

type MenuTarget =
  | { type: 'pane' }
  | { type: 'node'; id: string }
  | { type: 'edge'; id: string };

type ContextMenuState = {
  open: boolean;
  x: number;
  y: number;
  flowPosition?: { x: number; y: number } | null;
  target: any;
};

type ExecutionFormElement = {
  id?: string;
  name?: string;
  type?: string;
  label?: string;
  placeholder?: string;
  options?: Array<string | { label?: string; value?: string }>;
  optionsSlot?: string;
  selectKind?: 'single' | 'multi';
  defaultValue?: unknown;
  apiData?: Record<string, unknown> | null;
  eventType?: 'onChange' | 'onClick' | '';
  parameterId?: string;
  optionalParameter?: string;
  targetElementId?: string;
  responsePath?: string;
  rows?: number;
  columns?: number;
  data?: unknown[];
  displayKeys?: Array<string | { key?: string; label?: string }>;
  hideNullColumns?: boolean;
};

type ExecutionFormOption = string | { label?: string; value?: string };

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

const getExecutionElementKey = (element: ExecutionFormElement, index: number) =>
  element.name?.trim() || element.id || `${element.type || 'element'}-${index}`;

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

const Flow = ({ scenario, scenarios }: any) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { showAlert, showConfirm } = useAlert();
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    fetchScenario,
    saveScenario,
    addNode,
    setNodes,
    setEdges,
    selectedNodeId,
    setSelectedNodeId,
    duplicateNode,
    deleteSelectedEdges,
    nodeColors,
    exportSelectedNodes,
    visibleNodeTypes,
    startNodeId,
    deleteNode,
    deleteNodesByIds,
    addScenarioAsGroup,
    // 그룹노드 추가
    groupSelectedNodes,
    // undo/redo 기능 추가
    undo,
    redo,
    loadingUserData,
  } = useBuilderStore() as any;
  // undo/redo 기능 추가
  const canUndo = useBuilderHistoryStore((state) => state.past.length > 0);
  const canRedo = useBuilderHistoryStore((state) => state.future.length > 0);

  const { getNodes, project, setCenter } = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement | null>(null);

  const [toolMode, setToolMode] = useState<ToolMode>('pan');
  const isPanMode = toolMode === 'pan';
  const isSelectMode = toolMode === 'select';

  const selectedNodesCount = useMemo(
    () => nodes.filter((n: any) => n.selected).length,
    [nodes],
  );

  const [rightPanelWidth, setRightPanelWidth] = useState(400);
  const [isSimulatorVisible, setIsSimulatorVisible] = useState(false);
  const [isColorSettingsVisible, setIsColorSettingsVisible] = useState(false);
  const [isSimulatorExpanded, setIsSimulatorExpanded] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isNodesSettingModalOpen, setIsNodesSettingModalOpen] = useState(false);

  const [isLogVisible, setIsLogVisible] = useState(false);

  // 캔버스 노드 다중 선택
  const [selectedNodes, setSelectedNodes] = useState<any[]>([]);
  // 캔버스 노드 검색 기능
  const [searchType, setSearchType] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  // 캔버스 패널 접기/펼치기 상태
  const [isCanvasPanelCollapsed, setIsCanvasPanelCollapsed] = useState(false);
  // 에뮬 실행 데이터 표시 패널 상태 ( 캔버스 패널 height 조정 위해 별도 상태로 분리 )
  const [isSlotDisplayVisible, setIsSlotDisplayVisible] = useState(false);
  const [canvasPanelHeight, setCanvasPanelHeight] = useState(0);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  // 좌측 노드 패널 옵션
  // isMenuView - 노드가 없을 경우 노드 패널 활설화(새로생성), 상세보기 노드 패널 숨김.
  const nodeTreeUIOptions = useMemo(() => {
    return {
      isMenuView: nodes.length === 0 ? false : isSimulatorVisible,
    };
  }, [nodes, isSimulatorVisible]);

  useEffect(() => {
    const onload = async () => {
      if (scenario && !selectedVersion) {
        const res = await fetchScenario(scenario.id);
        // console.log("===========================> detail 조회: ", res)
        // setScenario(res);
      }
    };

    onload();
  }, []);

  // 20260316 - 플레이 추가
  const {
    runBetweenStartAndAnchor,
    stopExecution,
    executionRunning,
    selectBranchReply,
    cancelBranchReplySelection,
    submitFormInput,
    cancelFormInput,
  } = useBuilderExecution({ nodes, edges } as any);

  const pendingBranchSelection = builderExecutionStore(
    (state) => state.pendingBranchSelection,
  );
  const pendingFormInput = builderExecutionStore(
    (state) => state.pendingFormInput,
  );
  const [executionFormElements, setExecutionFormElements] = useState<
    ExecutionFormElement[]
  >([]);
  const [executionFormValues, setExecutionFormValues] = useState<
    Record<string, unknown>
  >({});

  useEffect(() => {
    if (!pendingFormInput) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExecutionFormElements([]);
      setExecutionFormValues({});
      return;
    }

    setExecutionFormElements(
      (
        (pendingFormInput.elements as ExecutionFormElement[] | undefined) ?? []
      ).filter(Boolean),
    );
    setExecutionFormValues(pendingFormInput.initialValues ?? {});
  }, [pendingFormInput]);

  const getExecutionElementKeyByElement = useCallback(
    (element: ExecutionFormElement) => {
      const index = executionFormElements.findIndex(
        (item) => item === element || item.id === element.id,
      );
      return getExecutionElementKey(element, Math.max(index, 0));
    },
    [executionFormElements],
  );

  const buildExecutionFormApiPayload = useCallback(
    (
      sourceElement: ExecutionFormElement,
      nextValues: Record<string, unknown>,
    ) => {
      const sourceValues: Record<string, unknown> = {
        ...(pendingFormInput?.slots ?? {}),
      };

      executionFormElements.forEach((item, index) => {
        const key = getExecutionElementKey(item, index);
        const value =
          nextValues[key] ??
          (item.name ? nextValues[item.name] : undefined) ??
          (item.id ? nextValues[item.id] : undefined) ??
          item.defaultValue ??
          '';

        if (item.id) sourceValues[item.id] = value;
        if (item.name) sourceValues[item.name] = value;
      });

      const sourceKey = getExecutionElementKeyByElement(sourceElement);
      const sourceValue = nextValues[sourceKey] ?? '';
      sourceValues.value = sourceValue;

      let payload: Record<string, unknown> = {};
      try {
        payload = parseOptionalParameter(
          sourceElement.optionalParameter,
          sourceValues,
        );
      } catch (error) {
        console.warn('Invalid Optional Parameter JSON:', error);
      }

      return payload;
    },
    [
      executionFormElements,
      getExecutionElementKeyByElement,
      pendingFormInput?.slots,
    ],
  );

  const applyExecutionApiResponseToTarget = useCallback(
    (sourceElement: ExecutionFormElement, response: unknown) => {
      if (!sourceElement.targetElementId) return;

      setExecutionFormElements((prev) => {
        const targetElement = prev.find(
          (item) => item.id === sourceElement.targetElementId,
        );
        if (!targetElement) return prev;

        const mappedTarget = mapResponseToTargetElement(
          targetElement as any,
          response,
          sourceElement.responsePath,
        ) as ExecutionFormElement;

        const targetIndex = Math.max(
          prev.findIndex((item) => item.id === targetElement.id),
          0,
        );
        const targetKey = getExecutionElementKey(targetElement, targetIndex);

        setExecutionFormValues((currentValues) => {
          if (!(targetKey in currentValues)) return currentValues;

          const allowedValues = new Set(
            (mappedTarget.options ?? []).map((option, index) => {
              if (option && typeof option === 'object') {
                return String(option.value ?? option.label ?? index + 1);
              }
              return String(option ?? '');
            }),
          );
          const currentValue = currentValues[targetKey];
          const isStillValid = Array.isArray(currentValue)
            ? currentValue.every((item) => allowedValues.has(String(item)))
            : allowedValues.has(String(currentValue));

          return isStillValid
            ? currentValues
            : { ...currentValues, [targetKey]: '' };
        });

        return prev.map((item) =>
          item.id === mappedTarget.id ? mappedTarget : item,
        );
      });
    },
    [],
  );

  const runExecutionFormElementApi = useCallback(
    async (
      element: ExecutionFormElement,
      nextValues: Record<string, unknown>,
    ) => {
      const endpoint =
        typeof element.apiData?.endPoint === 'string'
          ? element.apiData.endPoint.trim()
          : '';
      if (!endpoint || !element.targetElementId) return;

      const method =
        typeof element.apiData?.method === 'string'
          ? element.apiData.method.toLowerCase()
          : 'get';
      const headersText =
        typeof element.apiData?.headers === 'string' &&
        element.apiData.headers.trim()
          ? element.apiData.headers.trim()
          : DEFAULT_FORM_API_HEADERS;

      try {
        const headers = JSON.parse(headersText);
        const payload = buildExecutionFormApiPayload(element, nextValues);
        const parameterKey = element.parameterId?.trim();
        const sourceKey = getExecutionElementKeyByElement(element);
        const parameterParams = parameterKey
          ? {
              [parameterKey]: nextValues[sourceKey] ?? '',
            }
          : {};
        const clientMethod = apiClient[
          method as keyof typeof apiClient
        ] as unknown as (...args: any[]) => Promise<unknown>;

        if (typeof clientMethod !== 'function') return;

        const response =
          method === 'get' || method === 'delete'
            ? await clientMethod(endpoint, {
                params: {
                  ...payload,
                  ...parameterParams,
                },
                headers,
              })
            : await clientMethod(endpoint, payload, {
                params: parameterParams,
                headers,
              });

        applyExecutionApiResponseToTarget(element, response);
      } catch (error) {
        console.error('Execution form onchange API call failed:', error);
      }
    },
    [
      applyExecutionApiResponseToTarget,
      buildExecutionFormApiPayload,
      getExecutionElementKeyByElement,
    ],
  );

  const updateExecutionFormValue = useCallback(
    (name: string, value: unknown, element?: ExecutionFormElement) => {
      setExecutionFormValues((prev) => {
        const nextValues = {
          ...prev,
          [name]: value,
        };

        if (element?.eventType === 'onChange') {
          void runExecutionFormElementApi(element, nextValues);
        }

        return nextValues;
      });
    },
    [runExecutionFormElementApi],
  );

  const updateExecutionFormCheckbox = useCallback(
    (
      name: string,
      value: string,
      checked: boolean,
      element?: ExecutionFormElement,
    ) => {
      setExecutionFormValues((prev) => {
        const current = Array.isArray(prev[name]) ? prev[name] : [];
        const nextValues = {
          ...prev,
          [name]: checked
            ? [...current, value]
            : current.filter((item) => item !== value),
        };

        if (element?.eventType === 'onChange') {
          void runExecutionFormElementApi(element, nextValues);
        }

        return nextValues;
      });
    },
    [runExecutionFormElementApi],
  );

  const executionLogs = builderExecutionStore((state) => state.executionLogs);
  const executionError = builderExecutionStore((state) => state.executionError);
  const resetExecution = builderExecutionStore((state) => state.resetExecution);
  const [isExecutionLogVisible, setIsExecutionLogVisible] = useState(false);

  // 20260317 - 클립보드
  const copySelection = builderClipboardStore((state) => state.copySelection);
  const cutSelection = builderClipboardStore((state) => state.cutSelection);
  const pasteClipboard = builderClipboardStore((state) => state.pasteClipboard);
  const clipboard = builderClipboardStore((state) => state.clipboard);

  // ===========================================================
  // 메모 패드 상태 추가
  const [isMemoVisible, setIsMemoVisible] = useState(false);
  const [memos, setMemos] = useState([
    {
      id: getSafeUUID(),
      text: '',
      backgroundColor: '#fff7c2',
      textColor: '#111827',
    },
  ]) as any[];
  // ===========================================================

  // ===========================================================
  // 캔버스 메모 상태 추가
  const [memoNodes, setMemoNodes] = useState<MemoCanvasItem[]>([]);
  const [selectedMemoId, setSelectedMemoId] = useState<string | null>(null);
  const [draggingMemoId, setDraggingMemoId] = useState<string | null>(null);
  const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 1 });

  const resizeStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);

  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const addCanvasMemo = () => {
    const bounds = reactFlowWrapper.current?.getBoundingClientRect();
    if (!bounds) return;

    const center = project({
      x: bounds.width / 2,
      y: bounds.height / 2,
    });

    setMemoNodes((prev) => [
      ...prev,
      {
        id: getSafeUUID(),
        x: center.x - 120,
        y: center.y - 80,
        backgroundOpacity: 0.9,
        width: 400,
        height: 240,
        text: '',
        backgroundColor: '#fff7c2',
        textColor: '#111827',
        isCollapsed: false,
        zIndex: prev.length + 1,
      },
    ]);
  };

  const updateMemoNode = useCallback(
    (id: string, patch: Partial<MemoCanvasItem>) => {
      setMemoNodes((prev) =>
        prev.map((memo) => (memo.id === id ? { ...memo, ...patch } : memo)),
      );
    },
    [],
  );

  const removeMemoNode = useCallback((id: string) => {
    setMemoNodes((prev) => prev.filter((memo) => memo.id !== id));

    setSelectedMemoId((prev) => (prev === id ? null : prev));
  }, []);

  const toggleMemoCollapsed = useCallback((id: string) => {
    setMemoNodes((prev) =>
      prev.map((memo) =>
        memo.id === id ? { ...memo, isCollapsed: !memo.isCollapsed } : memo,
      ),
    );
  }, []);

  const handleMemoPointerDown = (event: React.PointerEvent, id: string) => {
    const memo = memoNodes.find((item) => item.id === id);
    if (!memo) return;

    dragStateRef.current = {
      id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: memo.x,
      startY: memo.y,
    };
  };

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragStateRef.current;
      if (drag) {
        const dx = (event.clientX - drag.startClientX) / viewport.zoom;
        const dy = (event.clientY - drag.startClientY) / viewport.zoom;

        setMemoNodes((prev) =>
          prev.map((memo) =>
            memo.id === drag.id
              ? { ...memo, x: drag.startX + dx, y: drag.startY + dy }
              : memo,
          ),
        );
      }

      const resize = resizeStateRef.current;
      if (resize) {
        const dx = (event.clientX - resize.startClientX) / viewport.zoom;
        const dy = (event.clientY - resize.startClientY) / viewport.zoom;

        setMemoNodes((prev) =>
          prev.map((memo) =>
            memo.id === resize.id
              ? {
                  ...memo,
                  width: Math.max(180, resize.startWidth + dx),
                  height: Math.max(100, resize.startHeight + dy),
                }
              : memo,
          ),
        );
      }
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
      resizeStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [viewport.zoom]);

  const handleMemoResizeStart = (event: React.PointerEvent, id: string) => {
    event.stopPropagation();

    const memo = memoNodes.find((item) => item.id === id);
    if (!memo) return;

    resizeStateRef.current = {
      id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startWidth: memo.width,
      startHeight: memo.height,
    };
  };
  // ===========================================================

  // ===========================================================
  // 마우스 우 클릭 메뉴
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    open: false,
    x: 0,
    y: 0,
    target: null,
  });

  const deleteEdge = (edgeId: string) => {
    const updateEdges = edges.filter((edge: any) => edge.id !== edgeId);
    setEdges(updateEdges);
  };

  const getSelectedNodeIds = useCallback(() => {
    return nodes
      .filter((node: any) => node.selected)
      .map((node: any) => node.id);
  }, [nodes]);

  const isSelectionLayerTarget = useCallback((target: EventTarget | null) => {
    if (!(target instanceof HTMLElement)) return false;

    const pane = target.closest('.react-flow__pane');
    const isSelectionPane = pane?.classList.contains('selection') ?? false;

    return Boolean(
      isSelectionPane ||
      target.closest('.react-flow__nodesselection') ||
      target.closest('.react-flow__nodesselection-rect') ||
      target.closest('.react-flow__selection'),
    );
  }, []);

  const closeContextMenu = () => {
    setContextMenu({
      open: false,
      x: 0,
      y: 0,
      target: null,
    });
  };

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

  const handlePaneContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();

    const clearedEdges: Edge<any>[] = edges.map((edge: any) => ({
      ...edge,
      selected: false,
    }));

    const { x, y } = getSafeMenuPosition(event.clientX, event.clientY, 'pane');
    const bounds = reactFlowWrapper.current?.getBoundingClientRect();
    const flowPosition = bounds
      ? project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        })
      : null;

    setSelectedNodeId(null);
    setEdges(clearedEdges);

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
    const bounds = reactFlowWrapper.current?.getBoundingClientRect();
    const flowPosition = bounds
      ? project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        })
      : null;

    setSelectedNodeId(node.id);
    setEdges(clearedEdges);

    setContextMenu({
      open: true,
      x,
      y,
      flowPosition,
      target: { type: 'node', id: node.id },
    });
  };

  const handleEdgeContextMenu = (event: React.MouseEvent, edge: Edge<any>) => {
    event.preventDefault();
    event.stopPropagation();

    const nextEdges: Edge<any>[] = edges.map((item: any) => ({
      ...item,
      selected: item.id === edge.id,
    }));

    const { x, y } = getSafeMenuPosition(event.clientX, event.clientY, 'edge');
    const bounds = reactFlowWrapper.current?.getBoundingClientRect();
    const flowPosition = bounds
      ? project({
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
        })
      : null;

    setSelectedNodeId(null);
    setEdges(nextEdges);

    setContextMenu({
      open: true,
      x,
      y,
      flowPosition,
      target: { type: 'edge', id: edge.id },
    });
  };

  const handleSelectionContextMenuCapture = useCallback(
    (event: React.MouseEvent) => {
      const selectedIds = getSelectedNodeIds();
      const hitSelectionLayer = isSelectionLayerTarget(event.target);

      if (!hitSelectionLayer) return;
      if (selectedIds.length === 0) return;

      event.preventDefault();
      event.stopPropagation();

      const { x, y } = getSafeMenuPosition(
        event.clientX,
        event.clientY,
        'node',
      );
      const bounds = reactFlowWrapper.current?.getBoundingClientRect();
      const flowPosition = bounds
        ? project({
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
          })
        : null;

      setContextMenu({
        open: true,
        x,
        y,
        flowPosition,
        target: {
          type: 'selection',
          ids: selectedIds,
        },
      });
    },
    [getSelectedNodeIds, isSelectionLayerTarget, project],
  );
  // ===========================================================

  // ===========================================================
  // 클립보드
  const pushHistory = useCallback(() => {
    useBuilderHistoryStore
      .getState()
      .push(makeSnapshot(useBuilderStore.getState()));
  }, []);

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
      });

      closeContextMenu();
    },
    [edges, nodes, pasteClipboard, pushHistory, setEdges, setNodes],
  );
  // ===========================================================

  // nodes가 undefined이거나 position 없는 항목을 보정
  const safeNodes = useMemo(() => {
    const list = Array.isArray(nodes) ? nodes : [];
    return list.filter(Boolean).map((n: any) => {
      // 기본 position 보정
      const px = n?.position?.x ?? n?.positionAbsolute?.x ?? 0;
      const py = n?.position?.y ?? n?.positionAbsolute?.y ?? 0;
      return { ...n, position: { x: px, y: py } };
    });
  }, [nodes]);

  // 그룹(시나리오) 접힘 처리도 safeNodes 기준으로
  const visibleNodes = useMemo(() => {
    const collapsedGroupIds = new Set(
      safeNodes
        .filter(
          (n: any) =>
            (n.type === 'scenario' || n.type === 'selectionGroup') &&
            n?.data?.isCollapsed,
        )
        .map((n: any) => n.id),
    );
    return safeNodes.filter(
      (n: any) => !n.parentNode || !collapsedGroupIds.has(n.parentNode),
    );
  }, [safeNodes]);

  const handleNodeClick = async (event: any, node: any) => {
    // 노드 클릭 시 shift 키로 다중 노드 선택 가능 하도록 수정
    const isShiftPressed = event.shiftKey;

    if (isShiftPressed) {
      setSelectedNodes((prev: any) => {
        const exists = prev.some((item: any) => item.id === node.id);
        if (exists) return prev;
        return [...prev, node];
      });
      setSelectedNodeId(null);
      return;
    } else {
      const userInfo = await loadingUserData();
      if (userInfo.unuse_nodes.includes(node.type)) {
        showAlert(
          'error',
          'error',
          `${t('The node does not have modification privileges')}`,
        );
        return;
      }
      setSelectedNodes((prev: any) => {
        const exists = prev.some((item: any) => item.id === node.id);
        if (exists) return prev;
        return [node];
      });
      setSelectedNodeId(node.id);
    }
  };

  const handlePaneClick = () => {
    setSelectedNodes([]);
    setSelectedNodeId(null);

    // 마우스 우 클릭 이벤트
    closeContextMenu();
  };

  const handleSelectionChange = useCallback(
    ({ nodes }: { nodes: Node<any>[] }) => {
      if (!isSelectMode) return;

      setSelectedNodes(nodes);
      setSelectedNodeId(nodes.length === 1 ? nodes[0].id : null);
    },
    [isSelectMode, setSelectedNodeId],
  );

  const handleMainResize = (mouseDownEvent: any) => {
    mouseDownEvent.preventDefault();
    const startSize = rightPanelWidth;
    const startPosition = mouseDownEvent.clientX;

    const onMouseMove = (mouseMoveEvent: any) => {
      const newSize = startSize - (mouseMoveEvent.clientX - startPosition);
      if (newSize > 350 && newSize < 1000) {
        setRightPanelWidth(newSize);
      }
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleDuplicateNode = () => {
    if (selectedNodeId) {
      duplicateNode(selectedNodeId);
    }
  };

  const handleKeyDown = (event: any) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      const isNodeSelected = nodes.some((node: any) => node.selected);
      if (!isNodeSelected) {
        deleteSelectedEdges();
      }
    }
  };

  const onDragStart = (event: any, nodeType: any) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = useCallback((event: any) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: any) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!reactFlowBounds) return;

      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      addNode(type, position);
    },
    [project, addNode],
  );

  // ========================================================================================================
  // 키보드 단축키 (Undo/Redo)
  useEffect(() => {
    const handleHistoryKey = (event: KeyboardEvent) => {
      const isMetaOrCtrl = event.metaKey || event.ctrlKey;
      if (!isMetaOrCtrl) return;

      const key = event.key.toLowerCase();

      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }

      if ((key === 'z' && event.shiftKey) || key === 'y') {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleHistoryKey);
    return () => window.removeEventListener('keydown', handleHistoryKey);
  }, [undo, redo]);
  // ========================================================================================================

  // ========================================================================================================
  // 그룹노드 핸들 함수
  const handleGroupSelectedNodes = () => {
    // console.log('===============> ', selectedNodes, edges);
    // 1. 현재 선택된 노드들의 ID를 빠르게 조회하기 위해 Set으로 변환합니다.
    const selectedNodeIds = new Set(selectedNodes.map((node) => node.id));

    // 2. 외부에 걸쳐있는 연결선(Edge)이 있는지 검사합니다.
    const hasExternalConnection = edges.some((edge: any) => {
      const isSourceSelected = selectedNodeIds.has(edge.source);
      const isTargetSelected = selectedNodeIds.has(edge.target);

      // [핵심 조건] 둘 중 하나만 선택되어 있다면 '외부 노드와 연결된 선'입니다.
      // XOR 연산(^)을 사용하면 둘 중 하나만 true일 때 true를 반환합니다.
      return isSourceSelected !== isTargetSelected;
    });

    // 3. 외부 연결선이 없다면 그룹화가 가능합니다.
    if (hasExternalConnection) {
      showAlert(
        'error',
        'info',
        `❌ ${t('Grouping failed: There is information associated with nodes other than the selected node.')}`, // 그룹화 실패: 선택한 노드 외의 노드와 연결되어 있는 정보가 있습니다.
      );
    } else {
      const groupLabel = window.prompt(
        `${t('Please enter a group name.')}`, // 그룹명을 입력하세요.
        `${t('Selected Group')}`,
      );
      if (groupLabel === null) return;
      groupSelectedNodes(groupLabel.trim() || `${t('Selected Group')}`);
    }
  };
  // ========================================================================================================

  // ========================================================================================================
  // 노드 검색 기능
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
  // ========================================================================================================

  // ========================================================================================================
  // 노드 검색 패널 높이에 따라 캔버스 패널 높이 조정
  const updateCanvasPanelHeight = useCallback(() => {
    if (!searchPanelRef.current) return;
    setCanvasPanelHeight(searchPanelRef.current.offsetHeight);
  }, []);
  useLayoutEffect(() => {
    updateCanvasPanelHeight();
  }, [
    updateCanvasPanelHeight,
    isCanvasPanelCollapsed,
    filteredSearchResults.length,
  ]);

  useEffect(() => {
    window.addEventListener('resize', updateCanvasPanelHeight);
    return () => window.removeEventListener('resize', updateCanvasPanelHeight);
  }, [updateCanvasPanelHeight]);
  // ========================================================================================================

  function goList() {
    router.back();
  }

  // version 관리
  const [selectedVersion, setSelectedVersion] = useState<Scenario | null>(
    scenario ?? null,
  );

  const getVersionNumber = (version?: string) =>
    Number(String(version ?? '').replace(/[^0-9]/g, '')) || 0;

  const selectedScenarioVersions = (scenarios ?? [])
    .filter((item: any) => item.groupId && item.groupId === scenario?.groupId)
    .sort(
      (a: any, b: any) =>
        getVersionNumber(a.versions) - getVersionNumber(b.versions),
    );
  // 상세보기 version 이동
  const handleSelectedVersion = async (data?: Scenario) => {
    if (!data?.id) return;

    const res = await fetchScenario(data.id);
    setNodes(res.nodes ?? []);
    setEdges(res.edges ?? []);
    setSelectedVersion(res);
  };

  return (
    <Box
      flex={1}
      sx={{ minHeight: 0 }}
      height={'100%'}
      display={'flex'}
      flexDirection={'column'}
      gap={1.5}
    >
      <Box
        border={1}
        flexGrow={1}
        height={0}
        minHeight={0}
        borderRadius={2}
        borderColor={COLORS.blueGrey[100]}
        display={'flex'}
        overflow={'hidden'}
      >
        <ScenarioGroupModal
          isOpen={isGroupModalOpen}
          onClose={() => setIsGroupModalOpen(false)}
          scenarios={scenarios.filter((s: any) => s.id !== scenario.id)}
          onSelect={(selected: any) => {
            addScenarioAsGroup(selected);
            setIsGroupModalOpen(false);
          }}
        />

        {/* 좌측 메뉴바 설정 모달팝업 */}
        <ScenarioNodesSettingModal
          isOpen={isNodesSettingModalOpen}
          onClose={() => setIsNodesSettingModalOpen(false)}
        />

        {/* 좌측 메뉴바 영역 */}
        <NodesTreeUI
          props={nodeTreeUIOptions}
          onScenarioGroupClick={() => setIsGroupModalOpen(true)}
          onNodesSettingClick={() => setIsNodesSettingModalOpen(true)}
        />

        {/* 우측 react flow 영역 */}
        <div
          className={styles.mainContent}
          ref={reactFlowWrapper}
          onContextMenuCapture={handleSelectionContextMenuCapture}
        >
          {/* Current Values */}
          {isSlotDisplayVisible && (
            <div
              className={styles.slotDisplayAnchor}
              style={{ top: `${canvasPanelHeight + 24}px` }}
            >
              <SlotDisplay />
            </div>
          )}

          {/* Memo Pad */}
          {isMemoVisible && (
            <div
              className={styles.memoPadAnchor}
              style={{ top: `${canvasPanelHeight + 24}px` }}
            >
              <MemoPad memos={memos} setMemos={setMemos} />
            </div>
          )}

          <div className={styles.topRightControls}>
            {/* 우측 상단 버튼 영역 
            <div
              onClick={() => {
                saveScenario(backend, scenario);
              }}
              onKeyDown={(e) =>
                handleInteractiveKeydown(e, () =>
                  saveScenario(backend, scenario),
                )
              }
              role="button"
              tabIndex={0}
            >
              <img
                src="/images/save.png"
                alt="Save Icon"
                className={styles.saveButton}
              />
            </div>
            <div
              onClick={() => {
                // 시뮬레이터 열 때 캔버스 패널은 자동으로 숨겨지도록 설정
                setIsCanvasPanelCollapsed(!isSimulatorVisible);
                // current values 패널은 시뮬레이터와 함께 보이도록 설정
                setIsSlotDisplayVisible(!isSimulatorVisible);
                // 시뮬레이터 토글
                setIsSimulatorVisible(!isSimulatorVisible);
              }}
              onKeyDown={(e) =>
                handleInteractiveKeydown(e, () =>
                  setIsSimulatorVisible(!isSimulatorVisible),
                )
              }
              role="button"
              tabIndex={0}
            >
              <img
                src="/images/chat_simulator.png"
                alt="Simulator Icon"
                className={
                  !isSimulatorVisible
                    ? styles.botButtonHidden
                    : styles.botButton
                }
              />
            </div>
          */}
          </div>
          <ReactFlow
            className={isPanMode ? styles.panCanvas : styles.selectCanvas}
            key={scenario?.id}
            nodes={visibleNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodeClick={handleNodeClick}
            onKeyDown={handleKeyDown}
            onDragOver={onDragOver}
            onDrop={onDrop}
            fitView
            style={{ backgroundColor: '#ffffff' }}
            fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
            // 메모 노드 드래그 시 뷰포트 업데이트
            onMove={(_, vp) => setViewport(vp)}
            // UX 개선을 위한 줌 및 패닝 설정
            zoomOnScroll // 마우스 휠 줌 사용
            zoomOnPinch // 트랙패드/터치 핀치 줌 사용
            zoomOnDoubleClick={false} // 더블클릭 실수 확대 방지
            minZoom={0.02} // 캔버스를 아주 멀리 축소 가능
            maxZoom={10} // 노드 편집할 때 충분히 크게 확대 가능
            panOnDrag={isPanMode} // 이동/선택 모드 전환 핵심
            selectionOnDrag={isSelectMode}
            selectionMode={SelectionMode.Partial}
            multiSelectionKeyCode="Shift" // 필요시 shift 없이 바로 다중선택 가능
            nodesDraggable={!isSimulatorVisible} // 시뮬레이터가 보이는 동안에는 노드 드래그 비활성화
            deleteKeyCode="Delete" // 'Delete' 키로 엣지 삭제
            // defaultEdgeOptions={{
            //   type: 'smoothstep', // step, smoothstep, bezier, simplebezier, default
            //   animated: false,
            //   markerEnd: { type: MarkerType.ArrowClosed, color: '#cbd5e1' },
            //   style: { stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '0' },
            // }}
            defaultEdgeOptions={{
              type: 'orthogonal', // custom options: draggable, draggableStep, orthogonal
              animated: false,
              markerEnd: { type: MarkerType.ArrowClosed, color: '#cbd5e1' },
              style: {
                stroke: '#cbd5e1',
                strokeWidth: 3,
                strokeDasharray: '0',
              },
            }}
            connectionLineStyle={{
              stroke: '',
              strokeWidth: 3,
              strokeDasharray: '0',
              animation: 'none',
            }}
            // 마우스 우클릭 메뉴 custom 수정
            onPaneContextMenu={handlePaneContextMenu}
            onNodeContextMenu={handleNodeContextMenu}
            onEdgeContextMenu={handleEdgeContextMenu}
            onPaneClick={handlePaneClick}
            onSelectionChange={handleSelectionChange}
          >
            <Controls />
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
                        saveScenario(scenario);
                      }}
                      title={`${t('Commit')} & ${t('Save Scenario')}`}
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
                        const payload = {
                          ...scenario,
                          version_yn: true,
                        };
                        resetExecution();
                        saveScenario(payload);
                      }}
                      title={t('Push Scenario')}
                      className={styles.toolButton}
                    >
                      <SendIcon size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={goList}
                      title={t('Back to Scenario List')}
                      className={styles.toolButton}
                    >
                      <ArrowLeft size={18} />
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
                      onClick={() => setToolMode('pan')}
                      title={t('Pan mode')}
                      className={`${styles.toolButton} ${isPanMode ? styles.toolButtonActive : ''}`}
                    >
                      <Hand size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setToolMode('select')}
                      title={t('Select mode')}
                      className={`${styles.toolButton} ${isSelectMode ? styles.toolButtonActive : ''}`}
                    >
                      <MousePointer2 size={18} />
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
                    {/* 마우스 우측 메뉴로 빠짐
                  <button
                    type="button"
                    title={isMemoVisible ? "Hide memo panel" : "Show memo panel"}
                    onClick={() => setIsMemoVisible((prev) => !prev)}
                    className={`${styles.toolButton} ${isMemoVisible ? styles.toolButtonActive : ""}`}
                  >
                    <NotebookPen size={18} />
                  </button>
                  */}
                    <button
                      type="button"
                      title={t('canvas add Memo')}
                      onClick={addCanvasMemo}
                      className={styles.toolButton}
                    >
                      <StickyNote size={18} />
                    </button>

                    <button
                      type="button"
                      title={t('Show chatbot simulator')}
                      onClick={() => {
                        // 시뮬레이터가 열리는 동안 노드 드래그 비활성화
                        // setIsLeftPanelCollapsed(!isSimulatorVisible); // isSimulatorVisible 값 변경 시 nodeTreeUIOption 에서 처리 함.
                        // 시뮬레이터 열 때 캔버스 패널은 자동으로 숨겨지도록 설정
                        // setIsCanvasPanelCollapsed(!isSimulatorVisible);
                        // current values 패널은 시뮬레이터와 함께 보이도록 설정
                        setIsSlotDisplayVisible(!isSimulatorVisible);
                        // 시뮬레이터 토글
                        setIsSimulatorVisible(!isSimulatorVisible);
                      }}
                      className={`${styles.toolButton} ${isSimulatorVisible ? styles.toolButtonActive : ''}`}
                    >
                      <Sparkles size={18} />
                    </button>

                    <button
                      type="button"
                      title={`${t('log preview')} (${t('DB JSON Edit')})`}
                      onClick={() => setIsLogVisible(true)}
                      className={`${styles.toolButton} ${isMemoVisible ? styles.toolButtonActive : ''}`}
                    >
                      <Activity size={18} />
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
                      title={t('Execution log')}
                      onClick={() => setIsExecutionLogVisible(true)}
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

                    <button
                      type="button"
                      title={t('Group Selected Nodes')}
                      onClick={handleGroupSelectedNodes}
                      className={styles.toolButton}
                    >
                      <b>{t('G')}</b>
                    </button>

                    <div
                      style={{
                        margin: '0 2px',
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

                {!isCanvasPanelCollapsed &&
                  filteredSearchResults.length > 0 && (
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
                            <div className={styles.searchResultId}>
                              {node.id}
                            </div>
                          </div>

                          <div className={styles.searchResultText}>
                            {getNodeSearchText(node)
                              .filter(Boolean)
                              .join(' ') || '(empty)'}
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
                onClick={() => setIsMemoVisible((prev) => !prev)}
              >
                <NotebookPen size={16} className={styles.layerMenuIcon} />
                {t('memo panel')}
              </button>
              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => setIsSlotDisplayVisible((prev) => !prev)}
              >
                <Database size={16} className={styles.layerMenuIcon} />
                {t('Runtime State')}
              </button>

              <div className={styles.layerMenuDivider} />

              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  setContextMenu({ open: false, x: 0, y: 0, target: 'pane' });
                  setToolMode('pan');
                }}
              >
                <Hand size={16} className={styles.layerMenuIcon} />
                <span>{t('Pan Mode')}</span>
              </button>
              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  setContextMenu({ open: false, x: 0, y: 0, target: 'pane' });
                  setToolMode('select');
                }}
              >
                <MousePointer2 size={16} className={styles.layerMenuIcon} />
                <span>{t('Select Mode')}</span>
              </button>

              <div className={styles.layerMenuDivider} />

              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  setContextMenu({ open: false, x: 0, y: 0, target: 'pane' });
                  addCanvasMemo();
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
                  setContextMenu({ open: false, x: 0, y: 0, target: 'pane' });
                  goList();
                }}
              >
                <ArrowLeft size={16} className={styles.layerMenuIcon} />
                <span>{t('Exit')}</span>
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

          {/* 엣지 우클릭 */}
          {contextMenu.open && contextMenu.target?.type === 'edge' && (
            <div
              className={styles.layerMenu}
              style={{ left: contextMenu.x, top: contextMenu.y }}
            >
              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  deleteEdge(contextMenu.target.id);
                  closeContextMenu();
                }}
              >
                <Trash2 size={16} className={styles.layerMenuIcon} />
                <span>{t('Delete Edge')}</span>
              </button>
            </div>
          )}

          {/* select 영역 */}
          {contextMenu.open && contextMenu.target?.type === 'selection' && (
            <div
              className={styles.layerMenu}
              style={{ left: contextMenu.x, top: contextMenu.y }}
            >
              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  copySelection({
                    nodes,
                    edges,
                    selectedNodeIds: contextMenu.target.ids,
                  });
                  closeContextMenu();
                }}
              >
                <Copy size={16} className={styles.layerMenuIcon} />
                <span>{t('Copy Selected Nodes')}</span>
              </button>

              <button
                type="button"
                className={styles.layerMenuItem}
                onClick={() => {
                  cutSelection({
                    nodes,
                    edges,
                    selectedNodeIds: contextMenu.target.ids,
                    deleteNodesByIds,
                  });
                  closeContextMenu();
                }}
              >
                <Scissors size={16} className={styles.layerMenuIcon} />
                <span>{t('Cut Selected Nodes')}</span>
              </button>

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
            </div>
          )}

          {/* Canvas Memo Layer */}
          <CanvasMemoLayer
            memoNodes={memoNodes}
            selectedMemoId={selectedMemoId}
            viewport={viewport}
            onSelect={setSelectedMemoId}
            onUpdate={updateMemoNode}
            onRemove={removeMemoNode}
            onToggleCollapse={toggleMemoCollapsed}
            onDragStart={handleMemoPointerDown}
            onResizeStart={handleMemoResizeStart}
          />
        </div>

        <div
          className={`${styles.controllerPanel} ${selectedNodeId ? styles.visible : ''}`}
        >
          <NodeController />
        </div>

        <div
          className={`${styles.resizerV} ${isSimulatorVisible && !isSimulatorExpanded ? styles.visible : ''}`}
          onMouseDown={handleMainResize}
        />

        <div
          className={`${styles.rightContainer} ${isSimulatorVisible ? styles.visible : ''}`}
          style={{
            width: isSimulatorExpanded
              ? 'max(600px, 50%)'
              : isSimulatorVisible
                ? `${rightPanelWidth}px`
                : '0',
          }}
        >
          <div className={styles.panel}>
            <ChatbotSimulator
              nodes={nodes}
              edges={edges}
              isVisible={isSimulatorVisible}
              isExpanded={isSimulatorExpanded}
              setIsExpanded={setIsSimulatorExpanded}
            />
          </div>
        </div>
      </Box>

      {/* 모달 팝업 ==================================================================== */}
      {/* Execution Log */}
      <Dialog
        open={isExecutionLogVisible}
        onClose={() => setIsExecutionLogVisible(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6">{t('Execution Log')}</Typography>
            <IconButton onClick={() => setIsExecutionLogVisible(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {executionError && (
            <Box
              sx={{
                mb: 2,
                p: 2,
                bgcolor: '#fdeded',
                color: '#5f2120',
                borderRadius: 1,
              }}
            >
              <Typography variant="body2">{executionError}</Typography>
            </Box>
          )}
          <Box
            sx={{
              bgcolor: '#1e1e1e',
              color: '#4af626',
              p: 2,
              borderRadius: 1,
              fontFamily: 'monospace',
              fontSize: '0.75rem',
              overflow: 'auto',
              maxHeight: '60vh',
            }}
          >
            <pre
              style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              {JSON.stringify(executionLogs, null, 2)}
            </pre>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setIsExecutionLogVisible(false)}
            variant="contained"
          >
            {t('Close')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* isLogVisible 로 hidden / flex 전환 */}
      <Dialog
        open={isLogVisible}
        onClose={() => setIsLogVisible(false)}
        fullWidth
        maxWidth="lg" // JSON 데이터는 가로로 길 수 있으므로 lg 권장
      >
        <DialogTitle>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6">{`${t('Log')} (${t('DB JSON Edit')})`}</Typography>
            <IconButton onClick={() => setIsLogVisible(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <LogPreview
            nodes={nodes}
            edges={edges}
            setNodes={setNodes}
            setEdges={setEdges}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsLogVisible(false)} variant="outlined">
            {t('Cancel')}
          </Button>
          {/* LogPreview 내부에 저장 로직이 있다면 버튼을 추가하거나 내부 버튼을 사용하세요 */}
        </DialogActions>
      </Dialog>

      {/* play 시 branch node type 모달 */}
      <Dialog
        open={!!pendingBranchSelection}
        onClose={cancelBranchReplySelection}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{t('Select Branch')}</DialogTitle>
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
            {executionFormElements.map((element, elementIndex) => {
              const elementName = getExecutionElementKey(element, elementIndex);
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
                                checked={checkedValues.includes(optionValue)}
                                onChange={(event) =>
                                  updateExecutionFormCheckbox(
                                    elementName,
                                    optionValue,
                                    event.target.checked,
                                    element,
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
                          element,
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
                  const columns = getGridDisplayColumns(element, objectRows);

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
                          {Array.from({ length: rows }).map((_, rowIndex) => (
                            <tr key={`${elementName}-${rowIndex}`}>
                              {Array.from({ length: columns }).map(
                                (__, columnIndex) => {
                                  const cellIndex =
                                    rowIndex * columns + columnIndex;
                                  return (
                                    <td key={columnIndex}>
                                      {String(flatGridData[cellIndex] ?? '')}
                                    </td>
                                  );
                                },
                              )}
                            </tr>
                          ))}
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
                      element,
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
  );
};

function ScenarioDetail(props: any) {
  // scenario, backend, scenarios
  const selectedScenario = useBuilderStore((s: any) => s.scenario);
  const scenarios = useBuilderStore((s: any) => s.scenarios);
  // console.log('selectedScenario==========================> ', selectedScenario);
  // console.log('scenarios==========================> ', scenarios);
  return (
    <ReactFlowProvider>
      <Flow {...props} scenario={selectedScenario} scenarios={scenarios} />
    </ReactFlowProvider>
  );
}

export default ScenarioDetail;
