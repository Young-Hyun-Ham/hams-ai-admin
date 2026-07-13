'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
  useMemo,
} from 'react';
import {
  Node,
  Edge,
  Connection,
  addEdge,
  useEdgesState,
  useNodesState,
  OnNodesChange,
  OnEdgesChange,
  MarkerType,
} from 'reactflow';
import { useTranslation } from 'react-i18next';

import { useApiMainStore } from '../app/management/api-main/utils/apiMainStore';

import {
  Intent,
  ApiInfo,
  NodeConfig,
  FieldMapping,
  SaveDeployRouterPayload,
  ExecuteByStepRequest,
  StepResult,
} from '@/lib/types/routerBuilder';
import { useAuthStore } from '@/lib/store/authStore';
import { routerBuilderService } from '@/lib/api/services/routerBuilderService';
import { apiChainService } from '@/lib/api/services/apiChainService';
import { nxApiRouterService } from '@/lib/api/services/nxApiRouterService';
import useAlert from '@/lib/hooks/useAlert';
import { useRunInputModal } from '@/components/RouterBuilder/hooks/useRunInputModal';

interface RouterContextType {
  // API Data
  apis: ApiInfo[];
  isApiDataLoading: boolean;

  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  setNodes: (nodes: Node[] | ((nds: Node[]) => Node[])) => void;
  setEdges: (edges: Edge[] | ((eds: Edge[]) => Edge[])) => void;
  onConnect: (params: Connection) => void;

  // Node Configurations (Mappings, Logic)
  nodeConfigs: Record<string, NodeConfig>;
  updateNodeMapping: (nodeId: string, mapping: FieldMapping) => void;
  removeNodeMapping: (nodeId: string, targetFieldId: string) => void;
  updateNodeLogic: (nodeId: string, logic: string) => void;
  updateContinueOnError: (nodeId: string, continue_on_error: boolean) => void;
  updateValidationStep: (nodeId: string, isValidationStep: boolean) => void;

  // UI State
  isMappingOpen: boolean;
  setIsMappingOpen: (open: boolean) => void;

  // Persistence & Intent
  saveRouter: () => Promise<void>;
  deployRouter: () => Promise<void>;
  isLoading: boolean;
  isSaving: boolean;
  isDeploying: boolean;
  isDeployModalOpen: boolean;
  setIsDeployModalOpen: (open: boolean) => void;
  deploymentPlan: any | null;
  prepareDeployment: () => void;
  routerId: string;
  setRouterId: (id: string) => void;
  intentId: string;
  setIntentId: (id: string) => void;
  intents: Intent[];
  addIntent: (name: string) => void;
  runRouter: () => Promise<void>;
  isRunning: boolean;
  isRunResultModalOpen: boolean;
  setIsRunResultModalOpen: (open: boolean) => void;
  lastRunResult: any;
  setLastRunResult: (result: any) => void;
  allStepResults: Record<string, StepResult>;

  // Node Actions
  deleteNode: (nodeId: string) => void;
  copyNode: (nodeId: string) => void;
  runNode: (nodeId: string) => void;
  updateNodeData: (nodeId: string, data: any) => void;
  updateNodeConfig: (nodeId: string, updates: Partial<NodeConfig>) => void;

  // Global Router Details
  routerName: string;
  setRouterName: (name: string) => void;
  routerDescription: string;
  setRouterDescription: (description: string) => void;
  version: string;
  setVersion: (version: string) => void;
  availableVersions: string[];

  // View Mode
  isViewMode: boolean;
  setIsViewMode: (mode: boolean) => void;

  // Canvas Settings
  isDraggable: boolean;
  setIsDraggable: (draggable: boolean) => void;

  // Condition Modal
  isConditionModalOpen: boolean;
  editingNodeId: string | null;
  openConditionModal: (nodeId: string) => void;
  closeConditionModal: () => void;

  // Popup intent
  isOpenPoupIntent: boolean;
  setOpenPopupIntent: (isOpen: boolean) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export const RouterProvider = ({ children }: { children: ReactNode }) => {
  const { showSnackbar } = useAlert();
  const { showRunInputModal } = useRunInputModal();
  const { t } = useTranslation();
  // API Data State
  const apiInfo = useApiMainStore((state) => state.apiInfo);

  const apis = useMemo(() => apiInfo || [], [apiInfo]);
  const isApiDataLoading = useApiMainStore((state) => state.isApiInfoLoading);
  const appendApisToRouter = useApiMainStore(
    (state) => state.appendApisToRouter,
  );

  const [nodes, setNodes, onNodesStateChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [nodeConfigs, setNodeConfigs] = useState<Record<string, NodeConfig>>(
    {},
  );

  // Wrap onNodesChange to handle config cleanup when nodes are removed (e.g. via Delete key)
  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      changes.forEach((change) => {
        if (change.type === 'remove') {
          setNodeConfigs((prev) => {
            const next = { ...prev };
            delete next[change.id];
            return next;
          });
        }
      });
      onNodesStateChange(changes);
    },
    [onNodesStateChange],
  );
  const savedRouter = useApiMainStore((state) => state.savedRouter);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [deploymentPlan, setDeploymentPlan] = useState<any | null>(null);
  const routerIdStore = useApiMainStore((state) => state.routerId);
  const [routerId, setRouterId] = useState(routerIdStore || 'RT26000001');
  const [intents, setIntents] = useState<Intent[]>([]);
  const [intentId, setIntentId] = useState('');
  const [isMappingOpen, setIsMappingOpen] = useState(false);
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isDraggable, setIsDraggable] = useState(true);
  const [routerName, setRouterName] = useState(savedRouter?.routerName || '');
  const [routerDescription, setRouterDescription] = useState('');
  const [isOpenPoupIntent, setOpenPopupIntent] = useState(false);
  const [version, setVersion] = useState('v1.0');
  const [availableVersions, setAvailableVersions] = useState<string[]>([
    'v1.0',
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [isRunResultModalOpen, setIsRunResultModalOpen] = useState(false);
  const [lastRunResult, setLastRunResult] = useState<any>(null);
  const [allStepResults, setAllStepResults] = useState<
    Record<string, StepResult>
  >({});

  // Load initial state
  useEffect(() => {
    const loadRouter = async () => {
      setIsLoading(true);

      if (routerId === 'ROUTER_TEMP') {
        setNodes([
          {
            id: 'START_NODE',
            type: 'START',
            position: { x: 250, y: 50 },
            data: { label: intentId },
          },
        ]);
        setEdges([]);
        setNodeConfigs({});
        setIsLoading(false);
        return;
      }
      try {
        const data =
          await routerBuilderService.getRouterBuilderDetail(routerId);
        if (data) {
          if (data.nodes && data.nodes.length > 0) {
            setIntentId(data.intentId);
            setNodes(data.nodes);
          } else {
            // Initialize with Start Node if empty
            setNodes([
              {
                id: 'START_NODE',
                type: 'START',
                position: { x: 250, y: 50 },
                data: { label: intentId },
              },
            ]);
          }
          if (data.edges) {
            const processedEdges = data.edges.map((edge: any) => {
              // If it's a logic node connection (true/false handle) or already has a label, force 'circle' type
              const isLogicEdge =
                edge.sourceHandleId === 'true' ||
                edge.sourceHandleId === 'false' ||
                edge.sourceHandle === 'true' ||
                edge.sourceHandle === 'false';
              if (
                isLogicEdge ||
                edge.label === 'TRUE' ||
                edge.label === 'FALSE'
              ) {
                return {
                  ...edge,
                  type: 'circle',
                  markerEnd: { type: MarkerType.ArrowClosed, color: '#cbd5e1' },
                };
              }
              return {
                ...edge,
                markerEnd: { type: MarkerType.ArrowClosed, color: '#cbd5e1' },
              };
            });
            setEdges(processedEdges);
          }
          if (data.nodeConfigs) setNodeConfigs(data.nodeConfigs);
          if (data.intentId) setIntentId(data.intentId);
          if (data.routerName) setRouterName(data.routerName);
          if (data.routerDescription)
            setRouterDescription(data.routerDescription);
          if (data.intentList && data.intentList.length > 0) {
            setIntents(
              data.intentList.map((value: any) => ({
                id: value.intentId,
                name: value.mainQuestion,
                description: value.mainQuestion,
              })),
            );
          }
          // if (data.version) setVersion(data.version);
          if (data.steps) {
            const steps = data.steps;
            const apiIds = steps
              .filter(
                (step: any) => step.type_code === 'API' && step.api_defn_id,
              )
              .map((step: any) => step.api_defn_id);

            if (apiIds.length > 0) {
              try {
                const apiDetails =
                  await nxApiRouterService.getApiDetails(apiIds);
                const mappedApis = apiDetails.map(
                  (item: any, index: number) => ({
                    ...item,
                    seq: index + 1,
                    category: 'API Data',
                  }),
                );
                appendApisToRouter(mappedApis, 'API Data');
              } catch (e) {
                console.error('Failed to fetch API details for steps', e);
              }
            }
          }
          setVersion('v1.0');
        } else {
          // Default initialization
          setNodes([
            {
              id: 'START_NODE',
              type: 'START',
              position: { x: 250, y: 50 },
              data: { label: intentId },
            },
          ]);
        }
      } catch (error) {
        console.error('Failed to load router:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRouter();
  }, [routerId, version, setNodes, setEdges]);

  // Sync state with savedRouter from store
  useEffect(() => {
    if (savedRouter) {
      if (savedRouter?.intentList && savedRouter.intentList.length > 0)
        savedRouter.intentList?.forEach((value) =>
          setIntents((prev) => [
            ...prev,
            {
              id: value.intentId,
              name: value.mainQuestion,
              description: value.mainQuestion,
            },
          ]),
        );
      if (savedRouter.routerName) setRouterName(savedRouter.routerName);
    }
  }, [savedRouter]);

  // Update Start Node label when intent changes
  useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.type === 'START') {
          return { ...node, data: { ...node.data, label: intentId } };
        }
        return node;
      }),
    );
  }, [intentId, setNodes]);

  const onConnect = useCallback(
    (params: Connection) => {
      if (params.source === params.target) {
        console.warn('Cannot connect node to itself');
        return;
      }
      const label =
        params.sourceHandle === 'true'
          ? 'TRUE'
          : params.sourceHandle === 'false'
            ? 'FALSE'
            : undefined;
      // Explicitly set type: 'circle' to ensure our custom edge is used
      setEdges((eds) => {
        // Remove existing edge from the same source and sourceHandle
        // This ensures a node (or a specific handle of a node) can only have one outgoing connection
        const filteredEdges = eds
          .filter(
            (e) =>
              !(
                e.source === params.source &&
                e.sourceHandle === params.sourceHandle
              ),
          )
          .filter((e) => e.target !== params.target);

        return addEdge(
          {
            ...params,
            label,
            type: 'circle',
            animated: false,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#cbd5e1',
            },
          },
          filteredEdges,
        );
      });
    },
    [setEdges],
  );

  // Builds the deploy payload.
  // Step metadata (step_seq, next_steps, type_code, …) is computed from the graph topology
  // and merged directly into each nodeConfigs entry.
  // nodeConfigs is the single source of truth — no separate steps array anywhere.
  const transformToExecutionPlan = useCallback(() => {
    const activeNodes = nodes
      .filter((n) => n.type === 'API' || n.type === 'LOGIC')
      .sort(
        (a, b) => a.position.y - b.position.y || a.position.x - b.position.x,
      );

    // Assign sequential numbers based on node order
    const nodeSeqMap: Record<string, number> = {};
    activeNodes.forEach((node, index) => {
      nodeSeqMap[node.id] = index + 1;
    });
    const endStepSeq = activeNodes.length + 1;
    let validation_step_order: number | undefined = undefined;

    // Build enriched nodeConfigs: existing UI config + computed step metadata
    const enrichedNodeConfigs: Record<string, any> = {};
    activeNodes.forEach((node) => {
      const config = nodeConfigs[node.id] || { mappings: [] };
      const seq = nodeSeqMap[node.id];
      if (config.is_validation_step) {
        validation_step_order = seq;
      }

      // Compute next_steps from graph edges
      const next_steps: any[] = [];
      const outgoingEdges = edges.filter((e) => e.source === node.id);
      if (outgoingEdges.length === 0) {
        //next_steps.push({ result: 'default', next_step_seq: endStepSeq });
      } else {
        outgoingEdges.forEach((edge) => {
          const targetSeq = nodeSeqMap[edge.target] || endStepSeq;
          let result = 'default';
          if (node.type === 'LOGIC') {
            if (edge.sourceHandle === 'true') result = 'True';
            if (edge.sourceHandle === 'false') result = 'False';
          }
          next_steps.push({ result, next_step_seq: targetSeq });
        });
      }

      const mappings = nodeConfigs[node.id]?.mappings || [];

      enrichedNodeConfigs[node.id] = {
        // Keep existing UI config fields
        ...config,
        // Computed step metadata (graph topology)
        step_seq: seq,
        type_code: node.type,
        api_defn_id: node.data.id || node.id,
        step_id: node.id,
        step_name: config.step_name || node.data.label,
        step_description:
          config.step_description ||
          node.data.description ||
          `Step for ${node.data.label}`,
        output_ref: node.data.outputRef || null,
        continue_on_error: config.continue_on_error ? 'Y' : 'N',
        condition: node.type === 'LOGIC' ? config.condition || null : null,
        next_steps,
        mappings,
      };
    });

    // merge condition from type_cd == 'LOGIC' to previous object in enrichedNodeConfigs
    // and remove type_cd == 'LOGIC'
    const mergeConfigs = (obj: Record<string, any>) => {
      const entries = Object.entries(obj);
      const result: Record<string, any> = {};

      // 1. Got only API Node
      entries.forEach(([key, value]) => {
        if (value.type_code !== 'LOGIC') {
          result[key] = { ...value };
        }
      });

      const invertOperator = (op: string) => {
        const map: Record<string, string> = {
          equals: 'notEquals',
          notEquals: 'equals',
          contains: 'notContains',
          notContains: 'contains',
          gt: 'lte',
          lt: 'gte',
          gte: 'lt',
          lte: 'gt',
          empty: 'notEmpty',
          notEmpty: 'empty',
        };
        return map[op] || `not_${op}`;
      };

      const invertCondition = (cond: any) => {
        if (!cond || !cond.rules) return cond;
        return {
          ...cond,
          rules: cond.rules.map((r: any) => ({
            ...r,
            operator: invertOperator(r.operator),
          })),
          // Swap AND <-> OR theo De Morgan
          logic:
            cond.logic === 'AND'
              ? 'OR'
              : cond.logic === 'OR'
                ? 'AND'
                : cond.logic,
        };
      };

      // 2. Transfer from LOGIC node to API node
      entries.forEach(([key, value]) => {
        if (value.type_code === 'LOGIC' && value.condition) {
          const trueCondition = value.condition;
          const falseCondition = invertCondition(value.condition);

          const visitedTargets = new Set<string>();
          const visitedLogic = new Set<string>([key]);
          const queue = [{ nodeId: key, conditionToApply: null as any }];

          while (queue.length > 0) {
            const current = queue.shift()!;
            const outgoingEdges = edges.filter(
              (e) => e.source === current.nodeId,
            );

            outgoingEdges.forEach((edge) => {
              let cond = current.conditionToApply;

              // Determine the condition to apply based on the branch (true/false) starting from the
              if (current.nodeId === key) {
                cond =
                  edge.sourceHandle === 'false' || edge.label === 'FALSE'
                    ? falseCondition
                    : trueCondition;
              }

              const targetObj = obj[edge.target];
              if (!targetObj) return;

              // If target is API node (already filtered into result)
              if (targetObj.type_code !== 'LOGIC') {
                if (result[edge.target] && !visitedTargets.has(edge.target)) {
                  visitedTargets.add(edge.target);
                  if (result[edge.target].condition) {
                    result[edge.target].condition.rules = [
                      ...(result[edge.target].condition.rules || []),
                      ...(cond.rules || []),
                    ];
                  } else {
                    result[edge.target].condition = JSON.parse(
                      JSON.stringify(cond),
                    );
                  }
                }
              } else {
                // If target is another LOGIC node, continue BFS
                if (!visitedLogic.has(edge.target)) {
                  visitedLogic.add(edge.target);
                  queue.push({ nodeId: edge.target, conditionToApply: cond });
                }
              }
            });
          }
        }
      });

      return result;
    };

    // Convert enrichedNodeConfigs map → ordered steps array
    const steps: any[] = Object.values(mergeConfigs(enrichedNodeConfigs)).sort(
      (a: any, b: any) => a.step_seq - b.step_seq,
    );

    // 3. Define helpers for mapping enlargement
    const getSourceStepSeq = (targetId: string): number | 'START' | null => {
      let currentId: string | null = targetId;
      const visited = new Set<string>();
      while (currentId) {
        const edge = edges.find((e) => e.target === currentId);
        if (!edge) break;
        const sourceId = edge.source;
        if (sourceId === 'START_NODE') return 'START';
        if (visited.has(sourceId)) break;
        visited.add(sourceId);
        // Find if the source is in our steps array
        const sourceStep = steps.find((s) => s.step_id === sourceId);
        if (sourceStep) return sourceStep.step_seq;
        currentId = sourceId;
      }
      return null;
    };

    const enlargeMapping = (m: any, nodeId: string) => {
      let stepSeq: number | 'START' | null = null;
      // Try to find step sequence from sourcePath if it exists and has an apiId
      const apiIdFromPath = m.sourcePath?.[0]?.apiId;
      if (apiIdFromPath) {
        stepSeq =
          steps.find((s) => s.api_defn_id === apiIdFromPath)?.step_seq || null;
      }
      // If not found in path, traverse graph backwards
      if (stepSeq === null) {
        stepSeq = getSourceStepSeq(nodeId);
      }

      const pathAddOn =
        stepSeq === 'START'
          ? 'request.ChatbotRequestDto.'
          : stepSeq !== null
            ? `step[${stepSeq}].response.result.`
            : 'request.ChatbotRequestDto.'; // Default to request if not found

      return {
        ...m,
        from:
          m.from?.includes('step[') || m.from?.includes('request.')
            ? m.from
            : `${pathAddOn}${m.sourceField}`,
        to: m.to?.includes('request') ? m.to : `request.${m.targetField}`,
      };
    };

    // 4. Update steps and nodeConfigs for flow_design
    steps.forEach((e) => {
      const stepSeq = getSourceStepSeq(e.step_id);
      const pathAddOn =
        stepSeq === 'START'
          ? 'request.ChatbotRequestDto.'
          : stepSeq !== null
            ? `step[${stepSeq}].response.result.`
            : 'request.ChatbotRequestDto.';

      e.mappings = (e.mappings || []).map((m: any) =>
        enlargeMapping(m, e.step_id),
      );

      if (e.condition?.rules) {
        e.condition.rules = e.condition.rules.map((r: any) => ({
          ...r,
          field:
            r.field?.includes('step[') || r.field?.includes('request.')
              ? r.field
              : `${pathAddOn}${r.field}`,
        }));
      }
      if (stepSeq !== 'START' && stepSeq !== null) {
        e.source = `step[${stepSeq}].response`;
      }
    });

    const finalNodeConfigs = JSON.parse(JSON.stringify(nodeConfigs));
    Object.keys(finalNodeConfigs).forEach((nodeId) => {
      if (finalNodeConfigs[nodeId].mappings) {
        finalNodeConfigs[nodeId].mappings = finalNodeConfigs[
          nodeId
        ].mappings.map((m: any) => enlargeMapping(m, nodeId));
      }
    });

    return {
      router_id: routerId,
      intent_id: intentId,
      router_name: routerName || intentId,
      router_desc: routerDescription,
      ...(validation_step_order !== undefined ? { validation_step_order } : {}),
      version: version,
      stream_code: savedRouter?.stream || 'CUS',
      biz_cls_cd: savedRouter?.module || 'BKD',
      dtl_cls_cd: savedRouter?.pageTitle || 'BKD_1001',
      flow_design: {
        nodes: nodes.map((n) => ({
          ...n,
          data: { ...n.data, runStatus: undefined },
        })),
        edges,
        nodeConfigs: finalNodeConfigs,
      },
      steps,
    };
  }, [
    nodes,
    routerId,
    intentId,
    routerName,
    routerDescription,
    version,
    edges,
    nodeConfigs,
  ]);

  const prepareDeployment = useCallback(() => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, runStatus: undefined } })),
    );
    const plan = transformToExecutionPlan();
    setDeploymentPlan(plan);
    setIsDeployModalOpen(true);
  }, [transformToExecutionPlan]);

  const deployRouter = useCallback(async () => {
    if (!intentId || intentId.trim() === '') {
      showSnackbar(
        'error',
        t('Intent is required before deploying the router.'),
      );
      return;
    }
    if (!deploymentPlan) return;

    setIsDeploying(true);
    setIsDeployModalOpen(false);
    try {
      const res = await routerBuilderService.deployRouter(
        deploymentPlan as SaveDeployRouterPayload,
      );

      if (res && res.api_rter_id) {
        setRouterId(res.api_rter_id);
      }

      showSnackbar('success', 'Router Deployed Successfully!');
    } catch (error) {
      console.error('Deployment failed:', error);
      showSnackbar(
        'error',
        `Deployment Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    } finally {
      setIsDeploying(false);
      setDeploymentPlan(null);
    }
  }, [deploymentPlan, intentId, showSnackbar, t]);

  const saveRouter = useCallback(async () => {
    if (!intentId || intentId.trim() === '') {
      showSnackbar('error', t('Intent is required before saving the router.'));
      return;
    }
    setIsSaving(true);
    try {
      const intentCheck = await nxApiRouterService.checkIntentUsed(intentId);
      if (intentCheck.is_used && intentCheck.router_id !== routerId) {
        showSnackbar(
          'error',
          t('This intent is already used by router: {{name}}', {
            name: intentCheck.router_name || intentCheck.router_id,
          }),
        );
        return;
      }
      setNodes((nds) =>
        nds.map((n) => ({ ...n, data: { ...n.data, runStatus: undefined } })),
      );
      const plan = transformToExecutionPlan() as Record<string, any>;

      if (!plan) return;

      plan.is_save = 'true' as string;

      const res = await routerBuilderService.saveRouter(
        plan as SaveDeployRouterPayload,
      );

      if (res && res.api_rter_id) {
        setRouterId(res.api_rter_id);
        showSnackbar('info', res.message);
      }
    } catch (error) {
      console.error('Save failed:', error);
      showSnackbar(
        'error',
        `Save Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    } finally {
      setIsSaving(false);
    }
  }, [intentId, routerId, showSnackbar, t, transformToExecutionPlan]);

  const updateNodeMapping = useCallback(
    (nodeId: string, mapping: FieldMapping) => {
      setNodeConfigs((prev) => {
        const config = prev[nodeId] || { mappings: [] };
        const existingMappingIdx = config.mappings.findIndex(
          (m) => m.targetFieldId === mapping.targetFieldId,
        );

        const newMappings = [...config.mappings];
        if (existingMappingIdx > -1) {
          newMappings[existingMappingIdx] = mapping;
        } else {
          newMappings.push(mapping);
        }

        return {
          ...prev,
          [nodeId]: { ...config, mappings: newMappings },
        };
      });
    },
    [],
  );

  const removeNodeMapping = useCallback(
    (nodeId: string, targetFieldId: string) => {
      setNodeConfigs((prev) => {
        const config = prev[nodeId];
        if (!config) return prev;

        return {
          ...prev,
          [nodeId]: {
            ...config,
            mappings: config.mappings.filter(
              (m) => m.targetFieldId !== targetFieldId,
            ),
          },
        };
      });
    },
    [],
  );

  const updateNodeLogic = useCallback((nodeId: string, logic: string) => {
    setNodeConfigs((prev) => ({
      ...prev,
      [nodeId]: {
        ...(prev[nodeId] || { mappings: [] }),
        condition_expr: logic,
      },
    }));
  }, []);

  const updateContinueOnError = useCallback(
    (nodeId: string, continue_on_error: boolean) => {
      setNodeConfigs((prev) => ({
        ...prev,
        [nodeId]: { ...(prev[nodeId] || { mappings: [] }), continue_on_error },
      }));
    },
    [],
  );

  const updateValidationStep = useCallback(
    (nodeId: string, is_validation_step: boolean) => {
      setNodeConfigs((prev) => {
        const next = { ...prev };
        if (is_validation_step) {
          Object.keys(next).forEach((key) => {
            if (next[key]?.is_validation_step) {
              next[key] = { ...next[key], is_validation_step: false };
            }
          });
        }
        next[nodeId] = {
          ...(prev[nodeId] || { mappings: [] }),
          is_validation_step,
        };
        return next;
      });
    },
    [],
  );

  const updateNodeConfig = useCallback(
    (nodeId: string, updates: Partial<NodeConfig>) => {
      setNodeConfigs((prev) => ({
        ...prev,
        [nodeId]: { ...(prev[nodeId] || { mappings: [] }), ...updates },
      }));
    },
    [],
  );

  const addIntent = useCallback((name: string) => {
    const newId = `INT-${Date.now().toString().slice(-4)}`;
    const newIntent: Intent = {
      id: newId,
      name,
      description: `Custom intent: ${name}`,
    };
    setIntents((prev) => [...prev, newIntent]);
    setIntentId(newId);
  }, []);

  const openConditionModal = useCallback((nodeId: string) => {
    setEditingNodeId(nodeId);
    setIsConditionModalOpen(true);
  }, []);

  const closeConditionModal = useCallback(() => {
    setIsConditionModalOpen(false);
    setEditingNodeId(null);
  }, []);

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) =>
        eds.filter((e) => e.source !== nodeId && e.target !== nodeId),
      );
      setNodeConfigs((prev) => {
        const next = { ...prev };
        delete next[nodeId];
        return next;
      });
    },
    [setNodes, setEdges],
  );

  const copyNode = useCallback(
    (nodeId: string) => {
      const nodeToCopy = nodes.find((n) => n.id === nodeId);
      if (!nodeToCopy) return;

      const newId = `${nodeToCopy.type || 'NODE'}_${Date.now()}`;
      const newNode: Node = {
        ...nodeToCopy,
        id: newId,
        position: {
          x: nodeToCopy.position.x + 40,
          y: nodeToCopy.position.y + 40,
        },
        selected: false,
      };

      setNodes((nds) => nds.concat(newNode));

      // Copy config if exists
      const configToCopy = nodeConfigs[nodeId];
      if (configToCopy) {
        setNodeConfigs((prev) => ({
          ...prev,
          [newId]: JSON.parse(JSON.stringify(configToCopy)),
        }));
      }
    },
    [nodes, nodeConfigs, setNodes],
  );

  const runRouter = useCallback(async () => {
    const plan = transformToExecutionPlan();
    const steps: any[] = (plan as any).steps || [];
    const nodeIdToOrderMap = new Map<string, number>(
      steps.map((s) => [s.step_id, s.step_seq]),
    );

    const user = useAuthStore.getState().user;

    const initialRunData = {
      header: {
        programNr: savedRouter?.pageTitle || 'SAR_M5002',
        tenId: '2000',
        ofcId: '00025',
        ofcCd: 'SELHO',
        usrId: user?.username || 'OPUSADM',
      },
      ChatbotRequestDto: {
        bizType: 'bizKeyCombo',
        bizKey: 'bizBkdTotalBkdNoCombo',
        bizModule: savedRouter?.module || 'BKD',
        obj03: 'AL0000184940',
        obj05: 'ALL',
      },
    };

    const executeRun = async (data: any) => {
      setIsRunning(true);
      setNodes((nds) =>
        nds.map((n) => ({ ...n, data: { ...n.data, runStatus: undefined } })),
      );

      const requestBody: ExecuteByStepRequest = {
        header: data.header,
        ChatbotRequestDto: data.ChatbotRequestDto,
        router_payload: plan as SaveDeployRouterPayload,
      };

      try {
        const stream = apiChainService.executeRouterByStep(requestBody);

        let finalResults: StepResult[] = [];
        for await (const chunk of stream) {
          if (
            (chunk.stepResults && chunk.stepResults.length > 0) ||
            chunk.status === 'FAILED'
          ) {
            const results = chunk.stepResults || [];
            finalResults = results;
            setNodes((nds) => {
              return nds.map((node) => {
                const stepExecutionOrder = nodeIdToOrderMap.get(node.id) || -1;
                // Fallback: If chunk FAILED, mark the failedAtStep node as error
                if (
                  chunk.status === 'FAILED' &&
                  stepExecutionOrder === chunk.failedAtStep
                ) {
                  return {
                    ...node,
                    data: { ...node.data, runStatus: 'error' },
                  };
                }

                const result = results.find(
                  (r: StepResult) => r.stepOrder === stepExecutionOrder,
                );

                if (result) {
                  let status: 'success' | 'error' | 'running' | undefined =
                    undefined;
                  if (result.status === 'SUCCESS') status = 'success';
                  else if (result.status === 'FAILED') status = 'error';
                  else if (result.status === 'RUNNING') status = 'running';

                  return { ...node, data: { ...node.data, runStatus: status } };
                }

                return node;
              });
            });

            // Set last result for the latest completed step
            if (results.length > 0) {
              const latestResult = results[results.length - 1];
              setLastRunResult({
                nodeName: latestResult.stepName,
                status:
                  latestResult.status === 'FAILED'
                    ? 'ERROR'
                    : latestResult.status,
                timestamp: new Date().toLocaleTimeString(),
                data: {
                  message:
                    latestResult.error ||
                    `Step ${latestResult.stepOrder} completed with ${latestResult.status}`,
                  duration: latestResult.durationMs,
                  responseSize: latestResult.responseSize,
                  response: latestResult.response,
                },
              });
            }
          }

          if (chunk.error) {
            const errorMessage =
              typeof chunk.error === 'object'
                ? JSON.stringify(chunk.error)
                : chunk.error;
            showSnackbar('error', `Execution Error: ${errorMessage}`);
          }

          if (chunk.status === 'SUCCESS' && chunk.finalResponse) {
            // You can choose whether to use "Final Response" or the last step's name.
            // Based on user feedback, they might prefer the step-specific identification.
            setLastRunResult((prev: any) => ({
              ...prev,
              nodeName: prev?.nodeName || 'Final Response',
              finalResponse: chunk.finalResponse,
              data: chunk.finalResponse, // Also show finalResponse as primary data
            }));
          }

          if (chunk.status === 'FAILED' && chunk.error) {
            const failedStepSeq = chunk.failedAtStep;
            const failedStep =
              typeof failedStepSeq === 'number'
                ? steps.find((s: any) => s.step_seq === failedStepSeq)
                : null;

            // Add to finalResults so it's available in allStepResults
            if (
              failedStepSeq &&
              !finalResults.find((r) => r.stepOrder === failedStepSeq)
            ) {
              finalResults.push({
                stepOrder: failedStepSeq,
                stepName: failedStep?.step_name || 'Execution error',
                status: 'ERROR',
                durationMs: 0,
                responseSize: 0,
                error: chunk.error,
              });
            }

            setLastRunResult({
              nodeName: failedStep?.step_name || 'Execution error',
              status: 'ERROR',
              timestamp: new Date().toLocaleTimeString(),
              data: chunk.error,
            });
          }
        }

        // After completion, populate allStepResults for per-node inspection
        const stepResultsMap: Record<string, StepResult> = {};
        finalResults.forEach((result: StepResult) => {
          const nodeId = steps.find(
            (s: any) => s.step_seq === result.stepOrder,
          )?.step_id;
          if (nodeId) {
            stepResultsMap[nodeId] = result;
          }
        });
        setAllStepResults(stepResultsMap);
      } catch (error) {
        console.error('Execution failed:', error);
        showSnackbar(
          'error',
          `Execution Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
      } finally {
        setIsRunning(false);
        setIsRunResultModalOpen(true);
      }
    };

    showRunInputModal(t('Execution Request Data'), () => {}, {
      initialData: initialRunData,
      onConfirm: executeRun,
    });
  }, [
    nodes,
    nodeConfigs,
    transformToExecutionPlan,
    savedRouter,
    showSnackbar,
    setNodes,
    showRunInputModal,
    t,
  ]);

  const runNode = useCallback(
    (nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;

      showSnackbar(
        'info',
        `Executing node: ${node.data.label}\nEndpoint: ${node.data.endpoint || 'N/A'}\nMethod: ${node.data.method || 'GET'}`,
      );
    },
    [nodes],
  );

  const updateNodeData = useCallback(
    (nodeId: string, newData: any) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return { ...node, data: { ...node.data, ...newData } };
          }
          return node;
        }),
      );
    },
    [setNodes],
  );

  return (
    <RouterContext.Provider
      value={{
        apis,
        isApiDataLoading,
        nodes,
        edges,
        onNodesChange,
        onEdgesChange,
        setNodes,
        setEdges,
        onConnect,
        nodeConfigs,
        updateNodeMapping,
        removeNodeMapping,
        updateNodeLogic,
        updateContinueOnError,
        updateValidationStep,
        updateNodeConfig,
        saveRouter,
        deployRouter,
        isLoading,
        isSaving,
        isDeploying,
        isDeployModalOpen,
        setIsDeployModalOpen,
        deploymentPlan,
        prepareDeployment,
        isMappingOpen,
        setIsMappingOpen,
        routerId,
        setRouterId,
        intentId,
        setIntentId,
        intents,
        addIntent,
        isConditionModalOpen,
        editingNodeId,
        openConditionModal,
        closeConditionModal,
        deleteNode,
        copyNode,
        runNode,
        updateNodeData,
        isViewMode,
        setIsViewMode,
        isDraggable,
        setIsDraggable,
        routerName,
        setRouterName,
        routerDescription,
        setRouterDescription,
        version,
        setVersion,
        availableVersions,
        runRouter,
        isRunning,
        isRunResultModalOpen,
        setIsRunResultModalOpen,
        lastRunResult,
        setLastRunResult,
        allStepResults,
        isOpenPoupIntent,
        setOpenPopupIntent,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export const useRouterState = () => {
  const context = useContext(RouterContext);
  if (context === undefined) {
    throw new Error('useRouterState must be used within a RouterProvider');
  }
  return context;
};
