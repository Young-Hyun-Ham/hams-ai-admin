import dagre from '@dagrejs/dagre';
import { Node, Edge, useReactFlow } from '@xyflow/react';
import { useCallback } from 'react';

const nodeWidth = 172;
const nodeHeight = 80;

export const useAutoLayout = () => {
  const { setNodes, setEdges } = useReactFlow();

  const onLayout = useCallback(
    (nodes: Node[], edges: Edge[], direction = 'TB') => {
      const isHorizontal = direction === 'LR';

      // Create a fresh graph instance to avoid state pollution from previous layouts
      const dagreGraph = new dagre.graphlib.Graph();
      dagreGraph.setDefaultEdgeLabel(() => ({}));
      dagreGraph.setGraph({ rankdir: direction });

      nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
      });

      edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target, { minlen: 2 });
      });

      dagre.layout(dagreGraph);

      const newNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        const x = nodeWithPosition ? nodeWithPosition.x : Math.random() * 400;
        const y = nodeWithPosition ? nodeWithPosition.y : Math.random() * 400;
        return {
          ...node,
          targetPosition: isHorizontal ? 'left' : 'top',
          sourcePosition: isHorizontal ? 'right' : 'bottom',
          position: {
            x: x - nodeWidth / 2,
            y: y - nodeHeight / 2,
          },
        };
      });

      return { nodes: newNodes, edges };
    },
    [],
  );

  return { onLayout };
};
