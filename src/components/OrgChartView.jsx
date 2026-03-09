import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import MindMapNode from './nodes/MindMapNode';
import { orgToTree, applyDagreLayout } from '../utils/layoutUtils';

const nodeTypes = { mindMapNode: MindMapNode };

export default function OrgChartView({ data }) {
  const { nodes: rawNodes, edges: rawEdges } = useMemo(
    () => orgToTree(data),
    [data]
  );

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(
    () =>
      applyDagreLayout(rawNodes, rawEdges, {
        direction: 'TB',
        rankSep: 100,
        nodeSep: 50,
      }),
    [rawNodes, rawEdges]
  );

  const [nodes, , onNodesChange] = useNodesState(layoutedNodes);
  const [edges, , onEdgesChange] = useEdgesState(layoutedEdges);

  return (
    <div className="viz-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(99, 102, 241, 0.08)" gap={24} size={1} />
        <Controls />
        <MiniMap
          nodeColor={() => '#a855f7'}
          maskColor="rgba(15, 15, 26, 0.8)"
        />
      </ReactFlow>
    </div>
  );
}
