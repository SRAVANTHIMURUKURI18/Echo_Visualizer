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
import { applyDagreLayout } from '../utils/layoutUtils';

const nodeTypes = { mindMapNode: MindMapNode };

export default function FlowchartView({ data }) {
  const { nodes: rawNodes, edges: rawEdges } = useMemo(() => {
    const sourceNodes = data.nodes || [];
    const sourceEdges = data.edges || data.links || data.connections || [];

    const nodes = sourceNodes.map((n, i) => ({
      id: String(n.id ?? i),
      type: 'mindMapNode',
      data: {
        label: n.label || n.name || n.title || `Node ${i + 1}`,
        value: n.description || n.type || '',
        depth: n.type === 'start' ? 0 : n.type === 'end' ? 5 : (i % 4) + 1,
        isRoot: n.type === 'start' || i === 0,
      },
      position: n.position || { x: 0, y: 0 },
    }));

    const edges = sourceEdges.map((e, i) => ({
      id: String(e.id ?? `edge-${i}`),
      source: String(e.source ?? e.from),
      target: String(e.target ?? e.to),
      label: e.label || '',
      animated: true,
    }));

    return { nodes, edges };
  }, [data]);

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
          nodeColor={() => '#6366f1'}
          maskColor="rgba(15, 15, 26, 0.8)"
        />
      </ReactFlow>
    </div>
  );
}
