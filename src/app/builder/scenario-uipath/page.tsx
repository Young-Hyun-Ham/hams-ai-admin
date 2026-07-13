'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, IconButton, Typography } from '@mui/material';
import {
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  CircleAlert,
  CirclePlus,
  Clock,
  ExternalLink,
  FileText,
  FormInput,
  Globe,
  Hand,
  Link as LinkIcon,
  MessageSquare,
  MoreVertical,
  PanelTop,
  Save,
  Search,
  Send,
  SlidersHorizontal,
  Split,
  SquareFunction,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import { createNodeData } from '../utils/nodeFactory';
import ActivityPickerModal, {
  type ActivityType,
} from './components/modals/ActivityPickerModal';
import { useBuilderStore } from '../store';
import Sidebar from '../components/SideBarMenuUploadFile';

import type { Edge, Node } from 'reactflow';
import type { ReactNode } from 'react';

const uiPathBlue = '#0f6cbd';
const lineColor = '#b8c2cc';
const panelBorder = '#d6dde5';

type ActivityCardProps = {
  title: string;
  icon: ReactNode;
  active?: boolean;
  invalid?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
};

type ScenarioSummary = {
  id?: string;
  name?: string;
  scenario_nm?: string;
};

type Reply = {
  display?: string;
  value?: string;
};

type Condition = {
  id?: string;
  slot?: string;
  operator?: string;
  value?: string;
  valueType?: string;
};

type FormElement = {
  id?: string;
  name?: string;
  label?: string;
  type?: string;
};

type Assignment = {
  key?: string;
  value?: string;
};

type BuilderNodeData = {
  id?: string;
  label?: string;
  title?: string;
  content?: string;
  message?: string;
  prompt?: string;
  outputVar?: string;
  slot?: string;
  url?: string;
  method?: string;
  display?: string;
  duration?: number;
  evaluationType?: string;
  replies?: Reply[];
  conditions?: Condition[];
  elements?: FormElement[];
  assignments?: Assignment[];
  responseMapping?: unknown[];
  scenarioId?: string | null;
};

type BuilderNode = Node<BuilderNodeData>;
type BuilderEdge = Edge<unknown>;

type InsertTarget = {
  sourceId?: string | null;
  sourceHandle?: string | null;
  targetId?: string | null;
};

function Connector({ onClick }: { onClick?: () => void }) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.stopPropagation();
          onClick?.();
        }
      }}
      sx={{
        width: 28,
        height: 24,
        mx: 'auto',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          borderLeft: `1px solid ${lineColor}`,
        },
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          border: `1px solid ${lineColor}`,
          bgcolor: '#fff',
          color: '#596977',
          display: 'grid',
          placeItems: 'center',
          zIndex: 1,
          transition: 'border-color 120ms ease, color 120ms ease',
          '&:hover': onClick
            ? {
                borderColor: uiPathBlue,
                color: uiPathBlue,
              }
            : undefined,
        }}
      >
        <CirclePlus size={10} />
      </Box>
    </Box>
  );
}

function EmptyDropZone({ onClick }: { onClick?: () => void }) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.stopPropagation();
          onClick?.();
        }
      }}
      sx={{
        height: 34,
        border: '1px dashed #d4dee8',
        bgcolor: '#fff',
        mx: 2,
        my: 1.5,
        display: 'grid',
        placeItems: 'center',
        color: '#4f6475',
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick
          ? {
              borderColor: uiPathBlue,
              color: uiPathBlue,
              bgcolor: '#f5fbff',
            }
          : undefined,
      }}
    >
      <CirclePlus size={14} />
    </Box>
  );
}

function FieldRow({
  label,
  placeholder,
  value,
  required,
  invalid,
  actionLabel,
}: {
  label: string;
  placeholder?: string;
  value?: string;
  required?: boolean;
  invalid?: boolean;
  actionLabel?: string;
}) {
  return (
    <Box sx={{ px: 1.25, pb: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 0.5,
        }}
      >
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 700,
            color: invalid ? '#c92127' : '#4e5c67',
          }}
        >
          {label}
          {required ? ' *' : ''}
        </Typography>
        {actionLabel ? (
          <Typography sx={{ fontSize: 12, color: uiPathBlue }}>
            {actionLabel}
          </Typography>
        ) : null}
      </Box>
      <Box
        sx={{
          height: 25,
          border: `1px solid ${invalid ? '#e4424d' : '#9aa7b2'}`,
          bgcolor: '#fff',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flex: 1,
            px: 1,
            fontSize: 12,
            color: value ? '#2f3b45' : '#7d8b96',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {value || placeholder}
        </Box>
        {invalid ? (
          <Box
            sx={{
              width: 22,
              display: 'grid',
              placeItems: 'center',
              color: '#d83b45',
            }}
          >
            <CircleAlert size={16} fill="#d83b45" color="#fff" />
          </Box>
        ) : null}
        <Box
          sx={{
            width: 25,
            height: '100%',
            borderLeft: `1px solid ${invalid ? '#e4424d' : '#9aa7b2'}`,
            display: 'grid',
            placeItems: 'center',
            color: '#41515f',
          }}
        >
          <SlidersHorizontal size={14} />
        </Box>
      </Box>
    </Box>
  );
}

function ActivityCard({
  title,
  icon,
  active,
  invalid,
  children,
  footer,
}: ActivityCardProps) {
  return (
    <Box
      sx={{
        width: '100%',
        border: `1px solid ${active ? uiPathBlue : panelBorder}`,
        borderLeft: `3px solid ${active ? uiPathBlue : '#536675'}`,
        boxShadow: active ? '0 2px 6px rgba(15, 108, 189, 0.35)' : 'none',
        bgcolor: '#fff',
      }}
    >
      <Box
        sx={{
          height: 33,
          bgcolor: '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
        }}
      >
        <Box sx={{ color: '#536675', display: 'grid', placeItems: 'center' }}>
          {icon}
        </Box>
        <Typography
          sx={{
            flex: 1,
            fontSize: 13,
            fontWeight: 700,
            color: '#4c5964',
          }}
        >
          {title}
        </Typography>
        {invalid ? <CircleAlert size={16} fill="#d83b45" color="#fff" /> : null}
        <MoreVertical size={18} color="#364652" />
      </Box>
      {children}
      {footer}
    </Box>
  );
}

function AdditionalProperties() {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        height: 32,
        bgcolor: '#f3f6f9',
        borderTop: '1px solid #e1e7ed',
        display: 'flex',
        alignItems: 'center',
        px: 1,
      }}
    >
      <Typography
        sx={{ flex: 1, fontSize: 12, fontWeight: 700, color: uiPathBlue }}
      >
        {t('Show additional properties')}
      </Typography>
      <ChevronDown size={16} color="#4c5b66" />
    </Box>
  );
}

function BranchLane({
  title,
  icon,
  children,
  onAdd,
}: {
  title: string;
  icon: ReactNode;
  children?: ReactNode;
  onAdd?: () => void;
}) {
  return (
    <Box
      sx={{
        mx: 1.5,
        mb: 1,
        border: `1px solid ${panelBorder}`,
        bgcolor: '#fff',
      }}
    >
      <Box
        sx={{
          height: 34,
          bgcolor: '#f6f7f8',
          borderLeft: '3px solid #536675',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 1.5,
        }}
      >
        <Box sx={{ color: '#60717f', display: 'grid', placeItems: 'center' }}>
          {icon}
        </Box>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#4c5964' }}>
          {title}
        </Typography>
      </Box>
      {children || <EmptyDropZone onClick={onAdd} />}
    </Box>
  );
}

const nodeTitles: Record<string, string> = {
  message: 'Message Box',
  branch: 'Branch',
  fixedmenu: 'Fixed Menu',
  slotfilling: 'Slot Filling',
  api: 'API',
  form: 'Form',
  llm: 'LLM',
  setSlot: 'Set Slot',
  delay: 'Delay',
  link: 'Link',
  toast: 'Toast',
  iframe: 'iFrame',
  scenario: 'Scenario Group',
  selectionGroup: 'Group',
};

const getNodeIcon = (type?: string) => {
  switch (type) {
    case 'message':
      return <MessageSquare size={16} />;
    case 'branch':
      return <Split size={16} />;
    case 'fixedmenu':
      return <PanelTop size={16} />;
    case 'slotfilling':
      return <Send size={16} />;
    case 'api':
      return <Globe size={16} />;
    case 'form':
      return <FormInput size={16} />;
    case 'llm':
      return <Bot size={16} />;
    case 'setSlot':
      return <SquareFunction size={16} />;
    case 'delay':
      return <Clock size={16} />;
    case 'link':
      return <LinkIcon size={16} />;
    case 'iframe':
      return <ExternalLink size={16} />;
    case 'scenario':
      return <FileText size={16} />;
    case 'selectionGroup':
      return <PanelTop size={16} />;
    default:
      return <CirclePlus size={16} />;
  }
};

const stringifyValue = (value: unknown) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return JSON.stringify(value);
};

const formatCondition = (condition: Condition) => {
  const left = condition.slot ? `{${condition.slot}}` : 'condition';
  const operator = condition.operator || '==';
  const right =
    condition.valueType === 'slot'
      ? `{${condition.value || ''}}`
      : condition.value || '';

  return `${left} ${operator} ${right}`.trim();
};

const getTopLevelNodes = (nodes: BuilderNode[]) =>
  nodes.filter((node) => !node.parentNode);

const getStartNode = (
  nodes: BuilderNode[],
  edges: BuilderEdge[],
  startNodeId?: string | null,
) => {
  const topLevelNodes = getTopLevelNodes(nodes);
  if (startNodeId) {
    const configuredStart = topLevelNodes.find(
      (node) => node.id === startNodeId,
    );
    if (configuredStart) return configuredStart;
  }

  return (
    topLevelNodes.find(
      (node) => !edges.some((edge) => edge.target === node.id),
    ) ||
    topLevelNodes
      .slice()
      .sort((a, b) => (a.position?.y ?? 0) - (b.position?.y ?? 0))[0] ||
    null
  );
};

const getNextEdge = (
  nodeId: string,
  edges: BuilderEdge[],
  sourceHandle?: string | null,
) => {
  const outgoing = edges.filter((edge) => edge.source === nodeId);

  if (sourceHandle) {
    return outgoing.find((edge) => edge.sourceHandle === sourceHandle) || null;
  }

  return (
    outgoing.find(
      (edge) => !edge.sourceHandle || edge.sourceHandle === 'default',
    ) ||
    outgoing[0] ||
    null
  );
};

const getWorkflowTail = (
  startNodeId: string | null,
  nodesById: Map<string, BuilderNode>,
  edges: BuilderEdge[],
) => {
  let currentId = startNodeId;
  let tailId: string | null = null;
  const visited = new Set<string>();

  while (currentId && !visited.has(currentId)) {
    const node = nodesById.get(currentId);
    if (!node) break;

    visited.add(currentId);
    tailId = currentId;

    if (node.type === 'branch') break;

    currentId = getNextEdge(currentId, edges)?.target || null;
  }

  return tailId;
};

const createEdge = ({
  source,
  target,
  sourceHandle,
}: {
  source: string;
  target: string;
  sourceHandle?: string | null;
}): BuilderEdge => ({
  id: `reactflow__edge-${source}${sourceHandle || ''}-${target}`,
  source,
  target,
  sourceHandle: sourceHandle || null,
  targetHandle: null,
  type: 'orthogonal',
});

function NodeFields({ node }: { node: BuilderNode }) {
  const { t } = useTranslation();
  const data = node.data || {};

  switch (node.type) {
    case 'message':
      return (
        <>
          <FieldRow label="Text" required value={data.content || ''} />
          {(data.replies?.length || 0) > 0 ? (
            <FieldRow
              label={t('Replies')}
              value={data.replies?.map((reply) => reply.display).join(', ')}
            />
          ) : null}
        </>
      );
    case 'slotfilling':
      return (
        <>
          <FieldRow label={t('Question')} required value={data.content || ''} />
          <FieldRow label={t('Slot')} required value={data.slot || ''} />
        </>
      );
    case 'api':
      return (
        <>
          <FieldRow label={t('Method')} value={data.method || 'GET'} />
          <FieldRow label={t('URL')} required value={data.url || ''} />
          <FieldRow
            label={t('Response mapping')}
            value={`${data.responseMapping?.length || 0} mappings`}
          />
        </>
      );
    case 'form':
      return (
        <>
          <FieldRow label={t('Title')} required value={data.title || ''} />
          <FieldRow
            label={t('Elements')}
            value={
              data.elements
                ?.map(
                  (element) => element.label || element.name || element.type,
                )
                .join(', ') || 'No elements'
            }
          />
        </>
      );
    case 'fixedmenu':
      return (
        <>
          <FieldRow
            label={t('Menu title')}
            required
            value={data.content || ''}
          />
          <FieldRow
            label={t('Menus')}
            value={data.replies?.map((reply) => reply.display).join(', ') || ''}
          />
        </>
      );
    case 'llm':
      return (
        <>
          <FieldRow label={t('Prompt')} required value={data.prompt || ''} />
          <FieldRow label={t('Output variable')} value={data.outputVar || ''} />
        </>
      );
    case 'setSlot':
      return (
        <FieldRow
          label={t('Assignments')}
          required
          value={
            data.assignments
              ?.map(
                (assignment) =>
                  `${assignment.key || ''} = ${assignment.value || ''}`,
              )
              .join(', ') || ''
          }
        />
      );
    case 'delay':
      return (
        <FieldRow label={t('Duration')} value={`${data.duration || 0} ms`} />
      );
    case 'link':
      return (
        <>
          <FieldRow label={t('Display')} value={data.display || ''} />
          <FieldRow label={t('URL')} required value={data.content || ''} />
        </>
      );
    case 'toast':
      return (
        <FieldRow label={t('Message')} required value={data.message || ''} />
      );
    case 'iframe':
      return <FieldRow label={t('URL')} required value={data.url || ''} />;
    case 'scenario':
      return (
        <>
          <FieldRow label={t('Label')} value={data.label || ''} />
          <FieldRow label={t('Scenario ID')} value={data.scenarioId || ''} />
        </>
      );
    default:
      return (
        <FieldRow
          label={t('Data')}
          value={stringifyValue(
            data.content || data.title || data.label || data.id,
          )}
        />
      );
  }
}

function WorkflowSequence({
  startNodeId,
  nodesById,
  edges,
  selectedNodeId,
  onSelectNode,
  onOpenInsert,
  visited,
}: {
  startNodeId: string | null;
  nodesById: Map<string, BuilderNode>;
  edges: BuilderEdge[];
  selectedNodeId?: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenInsert: (target: InsertTarget) => void;
  visited: Set<string>;
}) {
  const { t } = useTranslation();
  const items: ReactNode[] = [];
  let currentId = startNodeId;
  let localVisited = new Set(visited);

  while (currentId) {
    const nodeId = currentId;

    if (localVisited.has(nodeId)) {
      items.push(
        <ActivityCard
          key={`cycle-${nodeId}`}
          title={t('Cycle detected')}
          icon={<CircleAlert size={16} />}
          invalid
        >
          <FieldRow label={t('Node ID')} value={nodeId} />
        </ActivityCard>,
      );
      break;
    }

    const node = nodesById.get(nodeId);
    if (!node) break;

    localVisited = new Set(localVisited);
    localVisited.add(nodeId);
    items.push(
      <ActivityRenderer
        key={node.id}
        node={node}
        nodesById={nodesById}
        edges={edges}
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        onOpenInsert={onOpenInsert}
        visited={localVisited}
      />,
    );

    const nextEdge =
      node.type === 'branch' ? null : getNextEdge(node.id, edges);
    const nextId = nextEdge?.target || null;

    if (nextId) {
      items.push(
        <Connector
          key={`connector-${node.id}-${nextId}`}
          onClick={() =>
            onOpenInsert({
              sourceId: node.id,
              targetId: nextId,
            })
          }
        />,
      );
    }
    currentId = nextId;
  }

  return <>{items}</>;
}

function BranchFields({
  node,
  nodesById,
  edges,
  selectedNodeId,
  onSelectNode,
  onOpenInsert,
  visited,
}: {
  node: BuilderNode;
  nodesById: Map<string, BuilderNode>;
  edges: BuilderEdge[];
  selectedNodeId?: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenInsert: (target: InsertTarget) => void;
  visited: Set<string>;
}) {
  const { t } = useTranslation();
  const data = node.data || {};
  const isConditionType = data.evaluationType === 'CONDITION';
  const conditionText =
    isConditionType && (data.conditions?.length || 0) > 0
      ? data.conditions?.map(formatCondition).join(' | ')
      : data.content || '';

  const lanes =
    isConditionType && data.conditions?.length
      ? [
          ...data.conditions.map((condition, index) => ({
            title: formatCondition(condition),
            handle: data.replies?.[index]?.value,
            icon: <Check size={16} />,
          })),
          { title: 'Default', handle: 'default', icon: <X size={16} /> },
        ]
      : (data.replies || []).map((reply, index) => ({
          title: reply.display || `Option ${index + 1}`,
          handle: reply.value,
          icon: index === 0 ? <Check size={16} /> : <X size={16} />,
        }));

  return (
    <>
      <FieldRow
        label={isConditionType ? t('Condition') : t('Branch text')}
        required
        value={conditionText}
        placeholder={t('No branch condition')}
      />
      {lanes.length > 0 ? (
        lanes.map((lane) => {
          const targetId =
            getNextEdge(node.id, edges, lane.handle)?.target || null;
          return (
            <BranchLane
              key={`${node.id}-${lane.handle}`}
              title={lane.title}
              icon={lane.icon}
              onAdd={() =>
                onOpenInsert({
                  sourceId: node.id,
                  sourceHandle: lane.handle,
                })
              }
            >
              {targetId ? (
                <Box sx={{ p: 1.5 }}>
                  <Connector
                    onClick={() =>
                      onOpenInsert({
                        sourceId: node.id,
                        sourceHandle: lane.handle,
                        targetId,
                      })
                    }
                  />
                  <WorkflowSequence
                    startNodeId={targetId}
                    nodesById={nodesById}
                    edges={edges}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={onSelectNode}
                    onOpenInsert={onOpenInsert}
                    visited={visited}
                  />
                </Box>
              ) : (
                <EmptyDropZone />
              )}
            </BranchLane>
          );
        })
      ) : (
        <BranchLane title="Default" icon={<X size={16} />} />
      )}
    </>
  );
}

function ActivityRenderer({
  node,
  nodesById,
  edges,
  selectedNodeId,
  onSelectNode,
  onOpenInsert,
  visited,
}: {
  node: BuilderNode;
  nodesById: Map<string, BuilderNode>;
  edges: BuilderEdge[];
  selectedNodeId?: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenInsert: (target: InsertTarget) => void;
  visited: Set<string>;
}) {
  const { t } = useTranslation();
  const title = nodeTitles[node.type || ''] || node.type || 'Node';

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => onSelectNode(node.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          onSelectNode(node.id);
        }
      }}
      sx={{ outline: 'none' }}
    >
      <ActivityCard
        title={t(title)}
        icon={getNodeIcon(node.type)}
        active={selectedNodeId === node.id}
      >
        {node.type === 'branch' ? (
          <BranchFields
            node={node}
            nodesById={nodesById}
            edges={edges}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            onOpenInsert={onOpenInsert}
            visited={visited}
          />
        ) : (
          <NodeFields node={node} />
        )}
        <AdditionalProperties />
      </ActivityCard>
    </Box>
  );
}

function UiPathCanvas({
  nodes,
  edges,
  startNodeId,
  selectedNodeId,
  onSelectNode,
  onOpenInsert,
}: {
  nodes: BuilderNode[];
  edges: BuilderEdge[];
  startNodeId?: string | null;
  selectedNodeId?: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenInsert: (target: InsertTarget) => void;
}) {
  const { t } = useTranslation();
  const nodesById = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes],
  );
  const startNode = useMemo(
    () => getStartNode(nodes, edges, startNodeId),
    [edges, nodes, startNodeId],
  );
  const tailNodeId = useMemo(
    () => getWorkflowTail(startNode?.id || null, nodesById, edges),
    [edges, nodesById, startNode?.id],
  );

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        bgcolor: '#f7fafc',
        overflow: 'auto',
        display: 'flex',
        justifyContent: 'center',
        py: 2,
      }}
    >
      <Box sx={{ width: 'min(100%, 560px)', px: 2, pb: 4 }}>
        <Box
          sx={{
            height: 16,
            bgcolor: '#eaf4ff',
            color: '#1e4e7a',
            display: 'flex',
            alignItems: 'center',
            gap: 0.25,
            px: 0.5,
            fontSize: 10,
            fontWeight: 800,
          }}
        >
          <Zap size={11} fill="#1e73be" />
          {t('TRIGGER')}
        </Box>

        <ActivityCard title="Manual Trigger" icon={<Hand size={16} />} />
        {startNode ? (
          <>
            <Connector
              onClick={() =>
                onOpenInsert({
                  sourceId: null,
                  targetId: startNode.id,
                })
              }
            />
            <WorkflowSequence
              startNodeId={startNode.id}
              nodesById={nodesById}
              edges={edges}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onOpenInsert={onOpenInsert}
              visited={new Set()}
            />
          </>
        ) : (
          <Box sx={{ mt: 2 }}>
            <ActivityCard
              title={t('No scenario nodes')}
              icon={<CircleAlert size={16} />}
            >
              <FieldRow
                label={t('Status')}
                value="Select a scenario or add nodes from the library."
              />
            </ActivityCard>
          </Box>
        )}

        <EmptyDropZone
          onClick={() =>
            onOpenInsert({
              sourceId: tailNodeId,
              targetId: null,
            })
          }
        />
      </Box>
    </Box>
  );
}

function ScenarioUiPathPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const scenario = useBuilderStore(
    (state) => state.scenario as ScenarioSummary,
  );
  const nodes = useBuilderStore((state) => state.nodes as BuilderNode[]);
  const edges = useBuilderStore((state) => state.edges as BuilderEdge[]);
  const startNodeId = useBuilderStore((state) => state.startNodeId);
  const selectedNodeId = useBuilderStore((state) => state.selectedNodeId);
  const setNodes = useBuilderStore((state) => state.setNodes);
  const setEdges = useBuilderStore((state) => state.setEdges);
  const setStartNodeId = useBuilderStore((state) => state.setStartNodeId);
  const setSelectedNodeId = useBuilderStore((state) => state.setSelectedNodeId);
  const fetchScenario = useBuilderStore((state) => state.fetchScenario);
  const [insertTarget, setInsertTarget] = useState<InsertTarget | null>(null);
  const [activitySearch, setActivitySearch] = useState('');
  const [recentTypes, setRecentTypes] = useState<ActivityType[]>([
    'message',
    'setSlot',
    'branch',
    'form',
  ]);

  useEffect(() => {
    if (!scenario?.id) return;

    void fetchScenario(scenario.id);
  }, [fetchScenario, scenario?.id]);

  const closeActivityPicker = () => {
    setInsertTarget(null);
    setActivitySearch('');
  };

  const openActivityPicker = (target: InsertTarget) => {
    setInsertTarget(target);
    setActivitySearch('');
  };

  const handleSelectActivity = (type: ActivityType) => {
    if (!insertTarget) return;

    const sourceNode = insertTarget.sourceId
      ? nodes.find((node) => node.id === insertTarget.sourceId)
      : null;
    const targetNode = insertTarget.targetId
      ? nodes.find((node) => node.id === insertTarget.targetId)
      : null;
    const data = createNodeData(type) as BuilderNodeData;
    const sourcePosition = sourceNode?.position;
    const targetPosition = targetNode?.position;
    const position =
      sourcePosition && targetPosition
        ? {
            x: Math.round((sourcePosition.x + targetPosition.x) / 2),
            y: Math.round((sourcePosition.y + targetPosition.y) / 2),
          }
        : sourcePosition
          ? { x: sourcePosition.x, y: sourcePosition.y + 160 }
          : targetPosition
            ? { x: targetPosition.x, y: Math.max(40, targetPosition.y - 160) }
            : { x: 100, y: 100 };
    const newNode: BuilderNode = {
      id: data.id || `${type}-${Date.now()}`,
      type,
      position,
      data,
    };
    const nextEdges = edges.filter((edge) => {
      if (!insertTarget.sourceId || !insertTarget.targetId) return true;

      return !(
        edge.source === insertTarget.sourceId &&
        edge.target === insertTarget.targetId &&
        (edge.sourceHandle || null) === (insertTarget.sourceHandle || null)
      );
    });

    if (insertTarget.sourceId) {
      nextEdges.push(
        createEdge({
          source: insertTarget.sourceId,
          target: newNode.id,
          sourceHandle: insertTarget.sourceHandle,
        }),
      );
    }

    if (insertTarget.targetId) {
      nextEdges.push(
        createEdge({
          source: newNode.id,
          target: insertTarget.targetId,
        }),
      );
    }

    setNodes([...nodes, newNode]);
    setEdges(nextEdges);

    if (!insertTarget.sourceId) {
      setStartNodeId(newNode.id);
    }

    setSelectedNodeId(newNode.id);
    setRecentTypes((prev) =>
      [type, ...prev.filter((item) => item !== type)].slice(0, 6),
    );
    closeActivityPicker();
  };

  // Triggered when clicking items on the left Sidebar
  const handleClick = (
    stream: string,
    module: string,
    isLeaf: boolean,
    pgmId: string,
  ) => {
    console.log('=============>', stream, module, isLeaf, pgmId);
    // onSubmit(getSearchValues());
  };

  return (
    <Box
      sx={{
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#fff',
        border: `1px solid ${panelBorder}`,
      }}
    >
      <Box
        sx={{
          height: 48,
          borderBottom: `1px solid ${panelBorder}`,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1,
          flexShrink: 0,
        }}
      >
        <IconButton
          size="small"
          onClick={() => router.push('/builder/react-flow/scenario-list')}
        >
          <ArrowLeft size={18} />
        </IconButton>
        <Typography
          sx={{
            flex: 1,
            fontSize: 14,
            fontWeight: 700,
            color: '#26323d',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {scenario?.name || scenario?.scenario_nm || 'Scenario UiPath Builder'}
        </Typography>
        <IconButton size="small" aria-label="Search">
          <Search size={18} />
        </IconButton>
        <IconButton size="small" aria-label="Zoom out">
          <ZoomOut size={18} />
        </IconButton>
        <IconButton size="small" aria-label="Zoom in">
          <ZoomIn size={18} />
        </IconButton>
        <Button
          size="small"
          variant="contained"
          startIcon={<Save size={16} />}
          sx={{ height: 32, borderRadius: 1, textTransform: 'none' }}
        >
          Save
        </Button>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
        {/* <NodesTreeUI props={{ isMenuView: false }} /> */}

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0, gap: 1 }}>
          <Box>
            <Sidebar title="UI" onMenuClick={handleClick} />
          </Box>
          <UiPathCanvas
            nodes={nodes}
            edges={edges}
            startNodeId={startNodeId}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            onOpenInsert={openActivityPicker}
          />
        </Box>
        <ActivityPickerModal
          open={Boolean(insertTarget)}
          search={activitySearch}
          recentTypes={recentTypes}
          onSearchChange={setActivitySearch}
          onClose={closeActivityPicker}
          onSelect={handleSelectActivity}
        />
      </Box>
    </Box>
  );
}

export default ScenarioUiPathPage;
