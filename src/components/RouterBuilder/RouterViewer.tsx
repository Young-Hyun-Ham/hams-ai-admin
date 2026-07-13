'use client';

import React from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import StartNode from './CustomNodes/StartNode';
import ApiNode from './CustomNodes/ApiNode';
import ConditionNode from './CustomNodes/ConditionNode';
import CircleLabelEdge from './CustomNodes/CircleLabelEdge';

import { useRouterState } from '@/context/RouterContext';

const nodeTypes = {
  START: StartNode,
  API: ApiNode,
  LOGIC: ConditionNode,
};

const edgeTypes = {
  circle: CircleLabelEdge,
};

const RouterViewerInternal = () => {
  const { nodes, edges, onNodesChange, onEdgesChange } = useRouterState();

  return (
    <div style={{ height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        // Read-only settings
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        panOnScroll={true}
        zoomOnScroll={true}
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
        defaultEdgeOptions={{
          type: 'circle',
          animated: false,
          markerEnd: { type: MarkerType.ArrowClosed, color: '#475569' },
          style: { stroke: '#475569', strokeWidth: 2, strokeDasharray: '0' },
        }}
      >
        <Background color="#cbd5e1" gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
};

export default function RouterViewer() {
  return (
    <ReactFlowProvider>
      <RouterViewerInternal />
    </ReactFlowProvider>
  );
}
