/**
 * Auto-detect the best visualization type from JSON data.
 *
 * Returns { type: string, data: any }
 *   type ∈ ['flowchart', 'mindmap', 'piechart', 'barchart', 'orgchart']
 */

export const VIZ_TYPES = {
  FLOWCHART: 'flowchart',
  MINDMAP: 'mindmap',
  PIECHART: 'piechart',
  BARCHART: 'barchart',
  ORGCHART: 'orgchart',
};

export const VIZ_META = {
  [VIZ_TYPES.MINDMAP]: {
    label: 'Mind Map',
    icon: '🧠',
    description: 'Hierarchical idea visualization',
  },
  [VIZ_TYPES.FLOWCHART]: {
    label: 'Flowchart',
    icon: '🔀',
    description: 'Process & workflow diagram',
  },
  [VIZ_TYPES.PIECHART]: {
    label: 'Pie Chart',
    icon: '🥧',
    description: 'Proportional data breakdown',
  },
  [VIZ_TYPES.BARCHART]: {
    label: 'Bar Chart',
    icon: '📊',
    description: 'Comparative data visualization',
  },
  [VIZ_TYPES.ORGCHART]: {
    label: 'Org Chart',
    icon: '🏢',
    description: 'Organizational hierarchy',
  },
};

function isArrayOfLabelValue(data) {
  if (!Array.isArray(data) || data.length === 0) return false;
  return data.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      ('label' in item || 'name' in item || 'category' in item) &&
      ('value' in item || 'count' in item || 'amount' in item)
  );
}

function isArrayOfObjectsWithNumbers(data) {
  if (!Array.isArray(data) || data.length < 2) return false;
  return data.every((item) => {
    if (typeof item !== 'object' || item === null) return false;
    const values = Object.values(item);
    const hasNumeric = values.some((v) => typeof v === 'number');
    const hasString = values.some((v) => typeof v === 'string');
    return hasNumeric && hasString;
  });
}

function hasNodesAndEdges(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return false;
  const hasNodes = Array.isArray(data.nodes) && data.nodes.length > 0;
  const hasEdges =
    Array.isArray(data.edges) ||
    Array.isArray(data.links) ||
    Array.isArray(data.connections);
  return hasNodes && hasEdges;
}

function isOrgLike(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return false;
  return (
    ('name' in data || 'title' in data || 'role' in data) &&
    Array.isArray(data.children) &&
    data.children.length > 0
  );
}

function isNestedObject(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return false;
  const values = Object.values(data);
  return values.some(
    (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
  );
}

export function detectType(data) {
  // 1. Flowchart: { nodes: [...], edges/links: [...] }
  if (hasNodesAndEdges(data)) {
    return { type: VIZ_TYPES.FLOWCHART, data };
  }

  // 2. Pie chart: [{ label/name, value/count }, ...]
  if (isArrayOfLabelValue(data)) {
    return { type: VIZ_TYPES.PIECHART, data };
  }

  // 3. Bar chart: [{ category: "X", metric1: 10, metric2: 20 }, ...]
  if (isArrayOfObjectsWithNumbers(data)) {
    return { type: VIZ_TYPES.BARCHART, data };
  }

  // 4. Org chart: { name/title, children: [...] }
  if (isOrgLike(data)) {
    return { type: VIZ_TYPES.ORGCHART, data };
  }

  // 5. Mind map: any nested object
  if (isNestedObject(data)) {
    return { type: VIZ_TYPES.MINDMAP, data };
  }

  // 6. If plain array of primitives or single object, try to make a mind map
  if (typeof data === 'object' && data !== null) {
    return { type: VIZ_TYPES.MINDMAP, data };
  }

  // Fallback
  return { type: VIZ_TYPES.MINDMAP, data: { 'Data': data } };
}

/**
 * Return all compatible visualization types for the data.
 */
export function getCompatibleTypes(data) {
  const types = [];

  if (hasNodesAndEdges(data)) types.push(VIZ_TYPES.FLOWCHART);
  if (isArrayOfLabelValue(data)) types.push(VIZ_TYPES.PIECHART);
  if (isArrayOfObjectsWithNumbers(data)) {
    types.push(VIZ_TYPES.BARCHART);
    types.push(VIZ_TYPES.PIECHART); // can also show as pie
  }
  if (isOrgLike(data)) types.push(VIZ_TYPES.ORGCHART);
  if (isNestedObject(data) || isOrgLike(data)) types.push(VIZ_TYPES.MINDMAP);

  // Always allow mind map as a fallback
  if (!types.includes(VIZ_TYPES.MINDMAP)) {
    types.push(VIZ_TYPES.MINDMAP);
  }

  return types;
}
