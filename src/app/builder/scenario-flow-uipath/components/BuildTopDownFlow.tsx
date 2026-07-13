import { MarkerType, type Node } from 'reactflow';

import { FLOW_NODE_SIZES } from '../constants/nodeSizes';

import type {
  AddNodeData,
  BuilderEdge,
  BuilderNode,
  InsertTarget,
  NodeSize,
} from '../types';

export const START_NODE_ID = '__flow_uipath_start__';
export const START_ADD_NODE_ID = '__flow_uipath_start_add__';
export const panelBorder = '#d6dde5';
export const lineColor = '#b8c2cc';

const nodeWidth: number = FLOW_NODE_SIZES.defaultWidth;
const defaultNodeHeight: number = FLOW_NODE_SIZES.defaultHeight;
const addNodeSize = 30;
const edgeSegmentLength = 15; // edge 선 길이
const verticalGap = edgeSegmentLength * 2 + addNodeSize;
const laneGapX = 120;
const branchMinWidth: number = FLOW_NODE_SIZES.branchMinWidth;
const branchMinHeight: number = FLOW_NODE_SIZES.branchMinHeight;
const branchInnerNodeX = 24;
const branchCaseTopStart = 116;
const branchCaseHeaderHeight = 26;
const branchCasePaddingBottom = 14;
const branchCaseEmptyHeight = 78;
const branchCaseGap = 6;
const branchAddOffsetY =
  branchCaseHeaderHeight +
  (branchCaseEmptyHeight - branchCaseHeaderHeight - addNodeSize) / 2;
const branchFirstChildOffsetY = branchCaseHeaderHeight + verticalGap;
const estimatedGroupMinWidth: number = FLOW_NODE_SIZES.groupMinWidth;
const estimatedGroupMinHeight: number = FLOW_NODE_SIZES.groupMinHeight;
const estimatedGroupPaddingX = 36;
const estimatedGroupFirstChildY = 150;
const estimatedGroupBottomPadding = 56;
const collapsedGroupHeight = 28;

export const defaultEdgeOptions = {
  type: 'smoothstep',
  markerEnd: { type: MarkerType.ArrowClosed, color: lineColor },
  style: { stroke: lineColor, strokeWidth: 1.4 },
};

export const getTopLevelNodes = (nodes: BuilderNode[]) =>
  nodes.filter((node) => !node.parentNode);

export const getStartNode = (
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

const getOutgoingEdges = (nodeId: string, edges: BuilderEdge[]) =>
  edges
    .filter((edge) => edge.source === nodeId)
    .sort((a, b) =>
      String(a.sourceHandle || '').localeCompare(String(b.sourceHandle || '')),
    );

const normalizeSourceHandle = (sourceHandle?: string | null) =>
  !sourceHandle || sourceHandle === 'default' ? null : sourceHandle;

export const createWorkflowEdge = ({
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
  sourceHandle: normalizeSourceHandle(sourceHandle),
  targetHandle: null,
  ...defaultEdgeOptions,
});

const createDisplayEdge = (
  source: string,
  target: string,
  sourceHandle?: string | null,
): BuilderEdge => ({
  id: `flow-uipath-${source}${sourceHandle || ''}-${target}`,
  source,
  target,
  sourceHandle: normalizeSourceHandle(sourceHandle),
  targetHandle: null,
  ...defaultEdgeOptions,
});

const getBranchHandles = (node: BuilderNode) => {
  const data = node.data || {};

  if (node.type === 'api') return ['onSuccess', 'onError'];

  if (node.type !== 'branch') return ['default'];

  if (data.evaluationType === 'CONDITION' && data.conditions?.length) {
    return [
      ...data.conditions.map(
        (condition, index) =>
          data.replies?.[index]?.value || condition.id || `condition-${index}`,
      ),
      'default',
    ];
  }

  if (data.replies?.length) {
    return data.replies.map((reply, index) => reply.value || `reply-${index}`);
  }

  return ['default'];
};

export const buildTopDownFlow = ({
  nodes,
  edges,
  startNode,
  nodeSizes,
  onOpenInsert,
}: {
  nodes: BuilderNode[];
  edges: BuilderEdge[];
  startNode: BuilderNode | null;
  nodeSizes: Record<string, NodeSize>;
  onOpenInsert: (target: InsertTarget) => void;
}) => {
  const allNodesById = new Map(nodes.map((node) => [node.id, node]));
  const topLevelNodes = getTopLevelNodes(nodes);
  const measured = new Map<string, number>();
  const depthByNodeId = new Map<string, number>();
  const maxHeightByDepth = new Map<number, number>();
  const branchChildPositioned = new Map<string, { x: number; y: number }>();
  const branchChildParentById = new Map<string, string>();
  const branchAddNodes: Node<AddNodeData>[] = [];
  const branchDisplayEdges: BuilderEdge[] = [];
  const branchHeightById = new Map<string, number>();
  const branchWidthById = new Map<string, number>();
  const branchCaseTopsById = new Map<string, number[]>();
  const branchCaseHeightsById = new Map<string, number[]>();
  const branchLayoutDone = new Set<string>();
  const branchEmbeddedNodeIds = new Set<string>();

  const getNodeSize = (nodeId: string): NodeSize => ({
    width: nodeSizes[nodeId]?.width || nodeWidth,
    height: nodeSizes[nodeId]?.height || defaultNodeHeight,
  });
  const isCollapsedGroup = (node?: BuilderNode) =>
    node?.type === 'selectionGroup' && node.data?.flowCollapsed === true;
  const isCollapsedBranch = (node?: BuilderNode) =>
    node?.type === 'branch' && node.data?.flowCollapsed === true;
  const childNodeIdsByParentId = new Map<string, string[]>();
  const targetNodeIdsBySourceId = new Map<string, string[]>();

  nodes.forEach((node) => {
    if (!node.parentNode) return;
    childNodeIdsByParentId.set(node.parentNode, [
      ...(childNodeIdsByParentId.get(node.parentNode) || []),
      node.id,
    ]);
  });

  edges.forEach((edge) => {
    targetNodeIdsBySourceId.set(edge.source, [
      ...(targetNodeIdsBySourceId.get(edge.source) || []),
      edge.target,
    ]);
  });

  const hiddenNodeIds = new Set<string>();
  const markHiddenByCollapsedContainer = (
    nodeId: string,
    followEdges: boolean,
    visited = new Set<string>(),
  ) => {
    if (visited.has(nodeId)) return;

    const node = allNodesById.get(nodeId);
    if (!node) return;

    hiddenNodeIds.add(nodeId);

    const nextVisited = new Set(visited);
    nextVisited.add(nodeId);

    childNodeIdsByParentId
      .get(nodeId)
      ?.forEach((childNodeId) =>
        markHiddenByCollapsedContainer(childNodeId, followEdges, nextVisited),
      );

    if (followEdges || node.type === 'branch') {
      targetNodeIdsBySourceId
        .get(nodeId)
        ?.forEach((targetNodeId) =>
          markHiddenByCollapsedContainer(targetNodeId, true, nextVisited),
        );
    }
  };

  nodes.forEach((node) => {
    if (!isCollapsedGroup(node) && !isCollapsedBranch(node)) return;

    childNodeIdsByParentId
      .get(node.id)
      ?.forEach((childNodeId) =>
        markHiddenByCollapsedContainer(childNodeId, false),
      );

    if (node.type === 'branch') {
      targetNodeIdsBySourceId
        .get(node.id)
        ?.forEach((targetNodeId) =>
          markHiddenByCollapsedContainer(targetNodeId, true),
        );
    }
  });

  const isHiddenByCollapsedAncestor = (node: BuilderNode) => {
    if (hiddenNodeIds.has(node.id)) return true;

    let parentId = node.parentNode;

    while (parentId) {
      const parentNode = allNodesById.get(parentId);
      if (!parentNode) return false;
      if (isCollapsedGroup(parentNode)) return true;
      if (isCollapsedBranch(parentNode)) return true;
      parentId = parentNode.parentNode;
    }

    return false;
  };

  const getBranchDisplaySize = (nodeId: string): NodeSize => ({
    width: branchWidthById.get(nodeId) || getNodeSize(nodeId).width,
    height: branchHeightById.get(nodeId) || getNodeSize(nodeId).height,
  });

  const getEdgeForHandle = (nodeId: string, handleId: string) => {
    const sourceHandle = normalizeSourceHandle(handleId);
    return edges.find(
      (edge) =>
        edge.source === nodeId &&
        normalizeSourceHandle(edge.sourceHandle) === sourceHandle,
    );
  };

  const estimateGroupDisplaySize = (
    groupNode: BuilderNode,
    visitedGroup = new Set<string>(),
  ): NodeSize => {
    if (isCollapsedGroup(groupNode)) {
      return {
        width: Math.max(
          estimatedGroupMinWidth,
          getNodeSize(groupNode.id).width,
        ),
        height: collapsedGroupHeight,
      };
    }

    if (visitedGroup.has(groupNode.id)) {
      return { width: estimatedGroupMinWidth, height: estimatedGroupMinHeight };
    }

    const nextVisitedGroup = new Set(visitedGroup);
    nextVisitedGroup.add(groupNode.id);
    const groupChildren = nodes
      .filter((node) => node.parentNode === groupNode.id)
      .slice()
      .sort((a, b) => (a.position?.y || 0) - (b.position?.y || 0));

    if (groupChildren.length === 0) {
      return { width: estimatedGroupMinWidth, height: estimatedGroupMinHeight };
    }

    const groupChildIds = new Set(groupChildren.map((child) => child.id));
    const groupEdges = edges.filter(
      (edge) =>
        groupChildIds.has(edge.source) && groupChildIds.has(edge.target),
    );
    const entryChildren = groupChildren.filter(
      (child) => !groupEdges.some((edge) => edge.target === child.id),
    );
    const roots =
      entryChildren.length > 0 ? entryChildren : groupChildren.slice(0, 1);

    const measureChild = (
      childNode: BuilderNode,
      visitedChild = new Set<string>(),
    ): NodeSize => {
      if (visitedChild.has(childNode.id)) return getNodeSize(childNode.id);

      if (childNode.type === 'branch') {
        layoutBranch(childNode, visitedChild);
        return getBranchDisplaySize(childNode.id);
      }

      if (childNode.type === 'selectionGroup') {
        return estimateGroupDisplaySize(childNode, nextVisitedGroup);
      }

      const ownSize = getNodeSize(childNode.id);
      const nextEdge = groupEdges.find(
        (edge) =>
          edge.source === childNode.id &&
          normalizeSourceHandle(edge.sourceHandle) === null,
      );

      if (!nextEdge?.target) return ownSize;

      const targetNode = allNodesById.get(nextEdge.target);
      if (!targetNode) return ownSize;

      const nextVisitedChild = new Set(visitedChild);
      nextVisitedChild.add(childNode.id);
      const childSize = measureChild(targetNode, nextVisitedChild);

      return {
        width: Math.max(ownSize.width, childSize.width),
        height: ownSize.height + verticalGap + childSize.height,
      };
    };

    const rootSizes = roots.map((root) => measureChild(root));
    const width = Math.max(
      estimatedGroupMinWidth,
      Math.max(...rootSizes.map((size) => size.width)) +
        estimatedGroupPaddingX * 2,
    );
    const height = Math.max(
      estimatedGroupMinHeight,
      estimatedGroupFirstChildY +
        Math.max(...rootSizes.map((size) => size.height)) +
        estimatedGroupBottomPadding,
    );

    return { width, height };
  };

  const measureBranchChainWidth = (
    nodeId: string,
    visitedSubtree = new Set<string>(),
  ): number => {
    if (visitedSubtree.has(nodeId)) return nodeWidth;

    const node = allNodesById.get(nodeId);
    if (!node) return nodeWidth;

    if (node.type === 'branch') {
      layoutBranch(node, visitedSubtree);
      return getBranchDisplaySize(node.id).width;
    }

    if (node.type === 'selectionGroup') {
      return estimateGroupDisplaySize(node, visitedSubtree).width;
    }

    const nodeSize = getNodeSize(node.id);
    const nextEdge = getEdgeForHandle(node.id, 'default');
    if (!nextEdge?.target) return nodeSize.width;

    const nextVisitedSubtree = new Set(visitedSubtree);
    nextVisitedSubtree.add(node.id);

    return Math.max(
      nodeSize.width,
      measureBranchChainWidth(nextEdge.target, nextVisitedSubtree),
    );
  };

  function layoutBranch(branchNode: BuilderNode, visited = new Set<string>()) {
    if (branchLayoutDone.has(branchNode.id) || visited.has(branchNode.id)) {
      return;
    }

    if (isCollapsedBranch(branchNode)) {
      branchWidthById.set(
        branchNode.id,
        Math.max(branchMinWidth, getNodeSize(branchNode.id).width),
      );
      branchHeightById.set(branchNode.id, getNodeSize(branchNode.id).height);
      branchCaseTopsById.set(branchNode.id, []);
      branchCaseHeightsById.set(branchNode.id, []);
      branchLayoutDone.add(branchNode.id);
      return;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(branchNode.id);

    const handles = getBranchHandles(branchNode);
    const maxChildWidth = handles.reduce((maxWidth, handleId) => {
      const existingEdge = getEdgeForHandle(branchNode.id, handleId);
      if (!existingEdge?.target) return maxWidth;

      return Math.max(
        maxWidth,
        measureBranchChainWidth(existingEdge.target, nextVisited),
      );
    }, nodeWidth);
    const branchWidth = Math.max(
      branchMinWidth,
      maxChildWidth + branchInnerNodeX * 2,
    );
    const caseTops: number[] = [];
    const caseHeights: number[] = [];
    let nextCaseTop = branchCaseTopStart;

    branchWidthById.set(branchNode.id, branchWidth);

    const placeBranchChain = (
      childNode: BuilderNode,
      y: number,
      incomingAddNodeId: string,
      visitedSubtree = new Set<string>(),
    ): number => {
      if (visitedSubtree.has(childNode.id)) return y;

      if (childNode.type === 'branch') {
        layoutBranch(childNode, visitedSubtree);
      }

      const childSize =
        childNode.type === 'branch'
          ? getBranchDisplaySize(childNode.id)
          : childNode.type === 'selectionGroup'
            ? estimateGroupDisplaySize(childNode, visitedSubtree)
            : getNodeSize(childNode.id);

      branchEmbeddedNodeIds.add(childNode.id);
      branchChildParentById.set(childNode.id, branchNode.id);
      branchChildPositioned.set(childNode.id, {
        x: Math.max(16, (branchWidth - childSize.width) / 2),
        y,
      });
      branchDisplayEdges.push(
        createDisplayEdge(incomingAddNodeId, childNode.id),
      );

      if (childNode.type === 'branch') {
        return y + childSize.height;
      }

      const nextEdge = getEdgeForHandle(childNode.id, 'default');
      const addNodeId = `__flow_uipath_branch_add__${branchNode.id}__${childNode.id}__default`;
      const addY = y + childSize.height + edgeSegmentLength;

      branchAddNodes.push({
        id: addNodeId,
        type: 'add',
        parentNode: branchNode.id,
        extent: 'parent',
        position: {
          x: branchWidth / 2 - addNodeSize / 2,
          y: addY,
        },
        draggable: false,
        selectable: false,
        data: {
          target: {
            sourceId: childNode.id,
            sourceHandle: null,
            targetId: nextEdge?.target || null,
          },
          onAdd: onOpenInsert,
        },
      });
      branchDisplayEdges.push(createDisplayEdge(childNode.id, addNodeId));

      if (!nextEdge?.target) {
        return addY + addNodeSize;
      }

      const targetNode = allNodesById.get(nextEdge.target);
      if (!targetNode) {
        return addY + addNodeSize;
      }

      const nextVisitedSubtree = new Set(visitedSubtree);
      nextVisitedSubtree.add(childNode.id);
      return placeBranchChain(
        targetNode,
        y + childSize.height + verticalGap,
        addNodeId,
        nextVisitedSubtree,
      );
    };

    handles.forEach((handleId) => {
      const sourceHandle = normalizeSourceHandle(handleId);
      const existingEdge = getEdgeForHandle(branchNode.id, handleId);
      const addNodeId = `__flow_uipath_branch_add__${branchNode.id}__${handleId}`;
      const caseTop = nextCaseTop;
      const addY = caseTop + branchAddOffsetY;
      let caseBottom = caseTop + branchCaseEmptyHeight;

      caseTops.push(caseTop);
      branchAddNodes.push({
        id: addNodeId,
        type: 'add',
        parentNode: branchNode.id,
        extent: 'parent',
        position: {
          x: branchWidth / 2 - addNodeSize / 2,
          y: addY,
        },
        draggable: false,
        selectable: false,
        data: {
          target: {
            sourceId: branchNode.id,
            sourceHandle,
            targetId: existingEdge?.target || null,
          },
          onAdd: onOpenInsert,
        },
      });
      branchDisplayEdges.push(
        createDisplayEdge(branchNode.id, addNodeId, sourceHandle),
      );

      if (existingEdge?.target) {
        const targetNode = allNodesById.get(existingEdge.target);
        if (targetNode) {
          caseBottom = Math.max(
            caseBottom,
            placeBranchChain(
              targetNode,
              caseTop + branchFirstChildOffsetY,
              addNodeId,
              nextVisited,
            ) + branchCasePaddingBottom,
          );
        }
      }

      const caseHeight = caseBottom - caseTop;
      caseHeights.push(caseHeight);
      nextCaseTop = caseBottom + branchCaseGap;
    });

    branchCaseTopsById.set(branchNode.id, caseTops);
    branchCaseHeightsById.set(branchNode.id, caseHeights);
    branchHeightById.set(
      branchNode.id,
      Math.max(branchMinHeight, nextCaseTop + 10),
    );
    branchLayoutDone.add(branchNode.id);
  }

  nodes
    .filter(
      (node) => node.type === 'branch' && !isHiddenByCollapsedAncestor(node),
    )
    .forEach((branchNode) => layoutBranch(branchNode));

  const visibleTopLevelNodes = topLevelNodes.filter(
    (node) =>
      !branchEmbeddedNodeIds.has(node.id) && !isHiddenByCollapsedAncestor(node),
  );
  const nodesById = new Map(
    visibleTopLevelNodes.map((node) => [node.id, node]),
  );

  const measure = (nodeId: string | null, visited = new Set<string>()) => {
    if (!nodeId || visited.has(nodeId)) return nodeWidth;
    if (measured.has(nodeId)) return measured.get(nodeId) || nodeWidth;

    const node = allNodesById.get(nodeId);
    if (node?.type === 'branch') {
      layoutBranch(node, visited);
      const width = Math.max(
        branchWidthById.get(node.id) || nodeWidth,
        getNodeSize(node.id).width,
      );
      measured.set(nodeId, width);
      return width;
    }

    const childIds = getOutgoingEdges(nodeId, edges)
      .map((edge) => edge.target)
      .filter((targetId) => nodesById.has(targetId));

    if (childIds.length === 0) {
      measured.set(nodeId, nodeWidth);
      return nodeWidth;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(nodeId);
    const width = Math.max(
      nodeWidth,
      childIds.reduce(
        (sum, targetId) => sum + measure(targetId, nextVisited),
        0,
      ) +
        laneGapX * Math.max(0, childIds.length - 1),
    );

    measured.set(nodeId, width);
    return width;
  };

  const positioned = new Map<string, { x: number; y: number }>();

  const place = (
    nodeId: string | null,
    depth: number,
    centerX: number,
    visited = new Set<string>(),
  ) => {
    if (!nodeId || visited.has(nodeId)) return;
    if (!nodesById.has(nodeId)) return;

    const node = allNodesById.get(nodeId);
    const size =
      node?.type === 'branch'
        ? getBranchDisplaySize(nodeId)
        : getNodeSize(nodeId);
    depthByNodeId.set(nodeId, depth);
    maxHeightByDepth.set(
      depth,
      Math.max(maxHeightByDepth.get(depth) || 0, size.height),
    );

    positioned.set(nodeId, {
      x: centerX - size.width / 2,
      y: 190,
    });

    const nextVisited = new Set(visited);
    nextVisited.add(nodeId);
    if (allNodesById.get(nodeId)?.type === 'branch') return;

    const childIds = getOutgoingEdges(nodeId, edges)
      .map((edge) => edge.target)
      .filter(
        (targetId) => nodesById.has(targetId) && !nextVisited.has(targetId),
      );
    const childWidths = childIds.map((targetId) => measure(targetId));
    const totalWidth =
      childWidths.reduce((sum, width) => sum + width, 0) +
      laneGapX * Math.max(0, childWidths.length - 1);
    let nextX = centerX - totalWidth / 2;

    childIds.forEach((targetId, index) => {
      const width = childWidths[index];
      place(targetId, depth + 1, nextX + width / 2, nextVisited);
      nextX += width + laneGapX;
    });
  };

  const rootWidth = Math.max(520, measure(startNode?.id || null));
  place(startNode?.id || null, 0, rootWidth / 2);
  const startSize = nodeSizes[START_NODE_ID] || { width: 230, height: 38 };

  const maxDepth = Math.max(0, ...Array.from(depthByNodeId.values()));
  const yByDepth = new Map<number, number>();
  let nextY = 32 + startSize.height + verticalGap;

  for (let depth = 0; depth <= maxDepth; depth += 1) {
    yByDepth.set(depth, nextY);
    nextY += (maxHeightByDepth.get(depth) || defaultNodeHeight) + verticalGap;
  }

  positioned.forEach((position, nodeId) => {
    const depth = depthByNodeId.get(nodeId) || 0;

    positioned.set(nodeId, {
      x: position.x,
      y: yByDepth.get(depth) || 190,
    });
  });

  const groupChildPositioned = new Map<string, { x: number; y: number }>();
  const groupChildAddNodes: Node<AddNodeData>[] = [];
  const groupChildEdges: BuilderEdge[] = [];
  const groupHeightById = new Map<string, number>();
  const groupWidthById = new Map<string, number>();
  const groupLayoutDone = new Set<string>();
  const groupMinWidth = 800;
  const groupMinHeight = 260;
  const groupPaddingX = 36;
  const groupFirstAddY = 96;
  const groupFirstChildY = 150;

  const getDisplayNodeSize = (node: BuilderNode): NodeSize => {
    if (node.type === 'selectionGroup') {
      return {
        width: groupWidthById.get(node.id) || getNodeSize(node.id).width,
        height: groupHeightById.get(node.id) || getNodeSize(node.id).height,
      };
    }

    if (node.type === 'branch') {
      layoutBranch(node);
      return getBranchDisplaySize(node.id);
    }

    return getNodeSize(node.id);
  };

  const layoutGroup = (groupNode: BuilderNode, visited = new Set<string>()) => {
    if (groupLayoutDone.has(groupNode.id) || visited.has(groupNode.id)) return;

    if (isCollapsedGroup(groupNode)) {
      groupWidthById.set(
        groupNode.id,
        Math.max(groupMinWidth, getNodeSize(groupNode.id).width),
      );
      groupHeightById.set(groupNode.id, collapsedGroupHeight);
      groupLayoutDone.add(groupNode.id);
      return;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(groupNode.id);

    const groupChildren = nodes
      .filter(
        (node) =>
          node.parentNode === groupNode.id &&
          !branchEmbeddedNodeIds.has(node.id) &&
          !isHiddenByCollapsedAncestor(node),
      )
      .slice()
      .sort((a, b) => (a.position?.y || 0) - (b.position?.y || 0));

    groupChildren
      .filter((childNode) => childNode.type === 'selectionGroup')
      .forEach((childGroup) => layoutGroup(childGroup, nextVisited));

    const groupChildIds = new Set(groupChildren.map((child) => child.id));
    const groupEdges = edges.filter(
      (edge) =>
        groupChildIds.has(edge.source) && groupChildIds.has(edge.target),
    );
    const groupEntryChildren = groupChildren.filter(
      (childNode) => !groupEdges.some((edge) => edge.target === childNode.id),
    );
    const groupRoots =
      groupEntryChildren.length > 0
        ? groupEntryChildren
        : groupChildren.slice(0, 1);
    const groupMeasureCache = new Map<string, number>();

    const measureGroupSubtree = (
      nodeId: string,
      visitedSubtree = new Set<string>(),
    ): number => {
      if (visitedSubtree.has(nodeId)) return nodeWidth;
      if (groupMeasureCache.has(nodeId)) {
        return groupMeasureCache.get(nodeId) || nodeWidth;
      }

      const node = allNodesById.get(nodeId);
      if (!node) return nodeWidth;

      if (node.type === 'branch') {
        const width = getDisplayNodeSize(node).width;
        groupMeasureCache.set(nodeId, width);
        return width;
      }

      const handles = getBranchHandles(node);
      const outgoingByHandle = handles.map((handleId) => {
        const sourceHandle = normalizeSourceHandle(handleId);
        return groupEdges.find(
          (edge) =>
            edge.source === nodeId &&
            normalizeSourceHandle(edge.sourceHandle) === sourceHandle,
        );
      });
      const nextVisitedSubtree = new Set(visitedSubtree);
      nextVisitedSubtree.add(nodeId);
      const childWidths = outgoingByHandle.map((edge) =>
        edge?.target
          ? measureGroupSubtree(edge.target, nextVisitedSubtree)
          : nodeWidth,
      );
      const childLaneWidth =
        childWidths.reduce((sum, width) => sum + width, 0) +
        laneGapX * Math.max(0, childWidths.length - 1);
      const width = Math.max(getDisplayNodeSize(node).width, childLaneWidth);

      groupMeasureCache.set(nodeId, width);
      return width;
    };

    const rootWidths = groupRoots.map((root) => measureGroupSubtree(root.id));
    const groupWidth = Math.max(
      groupMinWidth,
      rootWidths.reduce((sum, width) => sum + width, 0) +
        laneGapX * Math.max(0, rootWidths.length - 1) +
        groupPaddingX * 2,
    );
    const firstAddNodeId = `__flow_uipath_group_add__${groupNode.id}__start`;
    let contentBottom = groupFirstAddY + addNodeSize;

    groupWidthById.set(groupNode.id, groupWidth);

    groupChildAddNodes.push({
      id: firstAddNodeId,
      type: 'add',
      parentNode: groupNode.id,
      extent: 'parent',
      position: {
        x: groupWidth / 2 - addNodeSize / 2,
        y: groupFirstAddY,
      },
      draggable: false,
      selectable: false,
      data: {
        target: { parentId: groupNode.id },
        onAdd: onOpenInsert,
      },
    });

    const placeGroupSubtree = (
      childNode: BuilderNode,
      centerX: number,
      y: number,
      incomingAddNodeId: string,
      visitedSubtree = new Set<string>(),
    ) => {
      if (visitedSubtree.has(childNode.id)) return;

      const childSize = getDisplayNodeSize(childNode);

      groupChildPositioned.set(childNode.id, {
        x: Math.max(24, centerX - childSize.width / 2),
        y,
      });

      contentBottom = Math.max(contentBottom, y + childSize.height);
      groupChildEdges.push(createDisplayEdge(incomingAddNodeId, childNode.id));

      if (childNode.type === 'branch') {
        return;
      }

      const handles = getBranchHandles(childNode);
      const nextVisitedSubtree = new Set(visitedSubtree);
      nextVisitedSubtree.add(childNode.id);
      const childBottom = y + childSize.height;
      const childWidths = handles.map((handleId) => {
        const sourceHandle = normalizeSourceHandle(handleId);
        const existingEdge = groupEdges.find(
          (edge) =>
            edge.source === childNode.id &&
            normalizeSourceHandle(edge.sourceHandle) === sourceHandle,
        );

        return existingEdge?.target
          ? measureGroupSubtree(existingEdge.target, nextVisitedSubtree)
          : nodeWidth;
      });
      const totalChildWidth =
        childWidths.reduce((sum, width) => sum + width, 0) +
        laneGapX * Math.max(0, childWidths.length - 1);
      let nextX = centerX - totalChildWidth / 2;

      handles.forEach((handleId, index) => {
        const sourceHandle = normalizeSourceHandle(handleId);
        const existingEdge = groupEdges.find(
          (edge) =>
            edge.source === childNode.id &&
            normalizeSourceHandle(edge.sourceHandle) === sourceHandle,
        );
        const laneWidth = childWidths[index];
        const laneCenterX = nextX + laneWidth / 2;
        const addNodeId = `__flow_uipath_group_add__${groupNode.id}__${childNode.id}__${handleId}`;

        groupChildAddNodes.push({
          id: addNodeId,
          type: 'add',
          parentNode: groupNode.id,
          extent: 'parent',
          position: {
            x: laneCenterX - addNodeSize / 2,
            y: childBottom + edgeSegmentLength,
          },
          draggable: false,
          selectable: false,
          data: {
            target: {
              parentId: groupNode.id,
              sourceId: childNode.id,
              sourceHandle,
            },
            onAdd: onOpenInsert,
          },
        });

        groupChildEdges.push(
          createDisplayEdge(childNode.id, addNodeId, sourceHandle),
        );

        if (existingEdge?.target) {
          const targetNode = allNodesById.get(existingEdge.target);
          if (targetNode) {
            placeGroupSubtree(
              targetNode,
              laneCenterX,
              childBottom + verticalGap,
              addNodeId,
              nextVisitedSubtree,
            );
          }
        } else {
          contentBottom = Math.max(
            contentBottom,
            childBottom + edgeSegmentLength + addNodeSize,
          );
        }

        nextX += laneWidth + laneGapX;
      });
    };

    let rootX =
      groupWidth / 2 -
      (rootWidths.reduce((sum, width) => sum + width, 0) +
        laneGapX * Math.max(0, rootWidths.length - 1)) /
        2;

    groupRoots.forEach((root, index) => {
      const rootWidth = rootWidths[index];
      placeGroupSubtree(
        root,
        rootX + rootWidth / 2,
        groupFirstChildY,
        firstAddNodeId,
      );
      rootX += rootWidth + laneGapX;
    });

    groupHeightById.set(
      groupNode.id,
      Math.max(groupMinHeight, contentBottom + 56),
    );
    groupLayoutDone.add(groupNode.id);
  };

  nodes
    .filter(
      (node) =>
        node.type === 'selectionGroup' && !isHiddenByCollapsedAncestor(node),
    )
    .forEach((groupNode) => layoutGroup(groupNode));

  const realDisplayNodeIds = new Set(
    nodes
      .filter((node) => !isHiddenByCollapsedAncestor(node))
      .map((node) => node.id),
  );
  const canUseDisplayParent = (nodeId: string, parentId?: string | null) =>
    !!parentId && realDisplayNodeIds.has(parentId) && parentId !== nodeId;

  const displayNodes: Node[] = [
    {
      id: START_NODE_ID,
      type: 'start',
      position: { x: rootWidth / 2 - 115, y: 32 },
      draggable: false,
      selectable: false,
      data: {},
    },
    {
      id: START_ADD_NODE_ID,
      type: 'add',
      position: {
        x: rootWidth / 2 - addNodeSize / 2,
        y: 32 + startSize.height + edgeSegmentLength,
      },
      draggable: false,
      selectable: false,
      data: {
        target: { sourceId: null, targetId: startNode?.id || null },
        onAdd: onOpenInsert,
      },
    },
    ...nodes
      .filter((node) => !isHiddenByCollapsedAncestor(node))
      .map((node) => ({
        ...node,
        data:
          node.type === 'selectionGroup'
            ? {
                ...node.data,
                onAddGroupNode: (groupId: string) =>
                  onOpenInsert({ parentId: groupId }),
                flowGroupHeight: groupHeightById.get(node.id),
                flowGroupWidth: groupWidthById.get(node.id),
              }
            : node.type === 'branch'
              ? {
                  ...node.data,
                  flowBranchHeight: branchHeightById.get(node.id),
                  flowBranchCaseTops: branchCaseTopsById.get(node.id),
                  flowBranchCaseHeights: branchCaseHeightsById.get(node.id),
                  flowBranchWidth: branchWidthById.get(node.id),
                }
              : node.data,
        parentNode: canUseDisplayParent(
          node.id,
          branchChildParentById.get(node.id),
        )
          ? branchChildParentById.get(node.id)
          : canUseDisplayParent(node.id, node.parentNode)
            ? node.parentNode
            : undefined,
        extent:
          canUseDisplayParent(node.id, branchChildParentById.get(node.id)) ||
          canUseDisplayParent(node.id, node.parentNode)
            ? ('parent' as const)
            : undefined,
        position: branchChildPositioned.get(node.id) ||
          groupChildPositioned.get(node.id) ||
          positioned.get(node.id) ||
          node.position || { x: 0, y: 190 },
        draggable: false,
      })),
    ...groupChildAddNodes,
    ...branchAddNodes,
  ];

  const displayEdges: BuilderEdge[] = [
    createDisplayEdge(START_NODE_ID, START_ADD_NODE_ID),
  ];

  if (startNode) {
    displayEdges.push(createDisplayEdge(START_ADD_NODE_ID, startNode.id));
  }

  displayEdges.push(...groupChildEdges);
  displayEdges.push(...branchDisplayEdges);

  topLevelNodes.forEach((node) => {
    if (
      branchEmbeddedNodeIds.has(node.id) ||
      isHiddenByCollapsedAncestor(node) ||
      node.type === 'branch'
    ) {
      return;
    }

    const handles = getBranchHandles(node);
    const existingEdges = getOutgoingEdges(node.id, edges);
    const nodeSize = getNodeSize(node.id);

    handles.forEach((handleId, index) => {
      const sourceHandle = normalizeSourceHandle(handleId);
      const existingEdge = existingEdges.find(
        (edge) => normalizeSourceHandle(edge.sourceHandle) === sourceHandle,
      );
      const nodePosition = positioned.get(node.id) || node.position;
      const addNodeId = `__flow_uipath_add__${node.id}__${handleId}`;
      const offset =
        node.type === 'branch' || node.type === 'api'
          ? ((index + 1) / (handles.length + 1)) * nodeSize.width -
            nodeSize.width / 2
          : 0;

      displayNodes.push({
        id: addNodeId,
        type: 'add',
        position: {
          x:
            (nodePosition?.x || 0) +
            nodeSize.width / 2 -
            addNodeSize / 2 +
            offset,
          y: (nodePosition?.y || 0) + nodeSize.height + edgeSegmentLength,
        },
        draggable: false,
        selectable: false,
        data: {
          target: {
            sourceId: node.id,
            sourceHandle,
            targetId: existingEdge?.target || null,
          },
          onAdd: onOpenInsert,
        },
      });

      displayEdges.push(createDisplayEdge(node.id, addNodeId, sourceHandle));
      if (existingEdge?.target) {
        displayEdges.push(createDisplayEdge(addNodeId, existingEdge.target));
      }
    });
  });

  const displayNodeIds = new Set(displayNodes.map((node) => node.id));
  const visibleDisplayEdges = displayEdges.filter(
    (edge) =>
      displayNodeIds.has(edge.source) && displayNodeIds.has(edge.target),
  );

  return { displayNodes, displayEdges: visibleDisplayEdges };
};
