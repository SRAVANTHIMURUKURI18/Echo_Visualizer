import dagre from 'dagre';

/**
 * Apply dagre layout to a set of React Flow nodes & edges.
 * @param {Array} nodes
 * @param {Array} edges
 * @param {Object} options  { direction: 'TB'|'LR'|'BT'|'RL', nodeWidth, nodeHeight, rankSep, nodeSep }
 * @returns {{ nodes: Array, edges: Array }}
 */
export function applyDagreLayout(
  nodes,
  edges,
  {
    direction = 'TB',
    nodeWidth = 200,
    nodeHeight = 60,
    rankSep = 80,
    nodeSep = 40,
  } = {}
) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    ranksep: rankSep,
    nodesep: nodeSep,
    marginx: 40,
    marginy: 40,
  });

  nodes.forEach((node) => {
    g.setNode(node.id, {
      width: node.measured?.width || nodeWidth,
      height: node.measured?.height || nodeHeight,
    });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const gNode = g.node(node.id);
    const w = node.measured?.width || nodeWidth;
    const h = node.measured?.height || nodeHeight;
    return {
      ...node,
      position: {
        x: gNode.x - w / 2,
        y: gNode.y - h / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}

/**
 * Recursively convert a nested JSON object into React Flow nodes and edges.
 * @param {Object|Array} data        The JSON data
 * @param {string}       rootLabel   Label for the root node
 * @returns {{ nodes: Array, edges: Array }}
 */
export function jsonToTree(data, rootLabel = 'Root') {
  const nodes = [];
  const edges = [];
  let idCounter = 0;

  function getId() {
    return `n-${idCounter++}`;
  }

  function walk(value, parentId, label, depth) {
    const nodeId = getId();
    
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      nodes.push({
        id: nodeId,
        type: 'mindMapNode',
        data: { label, depth, isRoot: depth === 0 },
        position: { x: 0, y: 0 },
      });

      if (parentId) {
        edges.push({
          id: `e-${parentId}-${nodeId}`,
          source: parentId,
          target: nodeId,
          animated: true,
        });
      }

      Object.entries(value).forEach(([key, val]) => {
        walk(val, nodeId, key, depth + 1);
      });
    } else if (Array.isArray(value)) {
      nodes.push({
        id: nodeId,
        type: 'mindMapNode',
        data: { label: `${label} [${value.length}]`, depth, isRoot: depth === 0 },
        position: { x: 0, y: 0 },
      });

      if (parentId) {
        edges.push({
          id: `e-${parentId}-${nodeId}`,
          source: parentId,
          target: nodeId,
          animated: true,
        });
      }

      value.forEach((item, i) => {
        if (typeof item === 'object' && item !== null) {
          const itemLabel = item.name || item.label || item.title || `Item ${i + 1}`;
          walk(item, nodeId, itemLabel, depth + 1);
        } else {
          walk(item, nodeId, String(item), depth + 1);
        }
      });
    } else {
      // Leaf node (primitive)
      nodes.push({
        id: nodeId,
        type: 'mindMapNode',
        data: {
          label,
          value: value !== undefined && value !== null ? String(value) : '',
          depth,
          isRoot: false,
        },
        position: { x: 0, y: 0 },
      });

      if (parentId) {
        edges.push({
          id: `e-${parentId}-${nodeId}`,
          source: parentId,
          target: nodeId,
        });
      }
    }
  }

  walk(data, null, rootLabel, 0);
  return { nodes, edges };
}

/**
 * Convert org-chart data { name, children } to nodes and edges.
 */
export function orgToTree(data) {
  const nodes = [];
  const edges = [];
  let idCounter = 0;

  function getId() {
    return `org-${idCounter++}`;
  }

  function walk(item, parentId, depth) {
    const nodeId = getId();
    const label = item.name || item.title || item.role || 'Unknown';
    const subtitle = item.role || item.title || item.department || '';

    nodes.push({
      id: nodeId,
      type: 'mindMapNode',
      data: { label, value: subtitle, depth, isRoot: depth === 0 },
      position: { x: 0, y: 0 },
    });

    if (parentId) {
      edges.push({
        id: `e-${parentId}-${nodeId}`,
        source: parentId,
        target: nodeId,
        animated: true,
      });
    }

    if (Array.isArray(item.children)) {
      item.children.forEach((child) => walk(child, nodeId, depth + 1));
    }
  }

  walk(data, null, 0);
  return { nodes, edges };
}

/**
 * Normalize pie chart data to { name, value } format.
 */
export function normalizePieData(data) {
  return data.map((item, i) => ({
    name: item.label || item.name || item.category || `Item ${i + 1}`,
    value: Number(item.value ?? item.count ?? item.amount ?? 0),
  }));
}

/**
 * Normalize bar chart data — extract numeric keys.
 */
export function normalizeBarData(data) {
  if (!Array.isArray(data) || data.length === 0) return { items: [], numericKeys: [] };

  const sample = data[0];
  const stringKeys = Object.keys(sample).filter((k) => typeof sample[k] === 'string');
  const numericKeys = Object.keys(sample).filter((k) => typeof sample[k] === 'number');
  const categoryKey = stringKeys[0] || 'name';

  const items = data.map((item, i) => ({
    name: item[categoryKey] || `Item ${i + 1}`,
    ...Object.fromEntries(numericKeys.map((k) => [k, Number(item[k]) || 0])),
  }));

  return { items, numericKeys };
}
