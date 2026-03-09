import { useMemo, useCallback } from 'react';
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
import { jsonToTree, applyDagreLayout } from '../utils/layoutUtils';

const nodeTypes = { mindMapNode: MindMapNode };

export default function MindMapView({ data }) {
  const { nodes: rawNodes, edges: rawEdges } = useMemo(() => {
    const rootLabel =
      typeof data === 'object' && !Array.isArray(data)
        ? Object.keys(data)[0] || 'Root'
        : 'Root';

    // If the data is a single top-level key, use its value as the tree
    const keys = typeof data === 'object' && !Array.isArray(data) ? Object.keys(data) : [];
    const treeData = keys.length === 1 ? data[keys[0]] : data;
    const label = keys.length === 1 ? keys[0] : rootLabel;

    return jsonToTree(treeData, label);
  }, [data]);

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(
    () =>
      applyDagreLayout(rawNodes, rawEdges, {
        direction: 'TB',
        rankSep: 80,
        nodeSep: 30,
      }),
    [rawNodes, rawEdges]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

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
          nodeColor={(n) => {
            if (n.data?.isRoot) return '#6366f1';
            const depth = n.data?.depth || 0;
            const colors = ['#6366f1', '#a855f7', '#ec4899', '#22d3ee', '#34d399', '#fb923c'];
            return colors[depth % colors.length];
          }}
          maskColor="rgba(15, 15, 26, 0.8)"
        />
      </ReactFlow>
    </div>
  );
}
