import { Handle, Position } from '@xyflow/react';

const DEPTH_COLORS = [
  '#6366f1', // blue
  '#a855f7', // purple
  '#ec4899', // pink
  '#22d3ee', // cyan
  '#34d399', // green
  '#fb923c', // orange
];

export default function MindMapNode({ data }) {
  const { label, value, depth = 0, isRoot } = data;
  const color = DEPTH_COLORS[depth % DEPTH_COLORS.length];

  if (isRoot) {
    return (
      <div className="custom-node root">
        <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
        <div className="node-label">{label}</div>
        <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      </div>
    );
  }

  return (
    <div className={`custom-node depth-${depth % 6}`}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: color, border: 'none', width: 6, height: 6 }}
      />
      <div className="node-label">{label}</div>
      {value && <div className="node-value">{value}</div>}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: color, border: 'none', width: 6, height: 6 }}
      />
    </div>
  );
}
