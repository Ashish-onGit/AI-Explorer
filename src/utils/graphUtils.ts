import { ArchitectureEdgeSpec, ArchitectureNodeData, FlowFilter } from '@/types/architecture';

export interface PositionedNode {
  data: ArchitectureNodeData;
  x: number;
  y: number;
  width: number;
  height: number;
}

const NODE_WIDTH = 216;
const NODE_HEIGHT = 68;
const GROUP_WIDTH = 248;
const GROUP_HEIGHT = 78;
const ROOT_WIDTH = 280;
const ROOT_HEIGHT = 86;

const LEVEL_Y_GAP = 148;
const CHILD_X_GAP = 236;
const MAX_COLS_PER_GROUP = 5;
const SUB_ROW_Y_GAP = 94;

/**
 * Deterministic hierarchical layout for the AI Explorer architecture tree.
 * Groups sit cleanly on their level row, and their children fan out neatly
 * underneath in compact sub-rows so the entire tree stays readable, symmetric,
 * and easy to pan on both desktop and mobile.
 */
export function layoutArchitectureTree(
  nodes: ArchitectureNodeData[],
  collapsedGroups: Set<string>,
): { visibleNodes: PositionedNode[]; visibleIds: Set<string> } {
  const byLevel = new Map<number, ArchitectureNodeData[]>();
  for (const node of nodes) {
    if (!byLevel.has(node.level)) {
      byLevel.set(node.level, []);
    }
    byLevel.get(node.level)!.push(node);
  }

  const visibleNodes: PositionedNode[] = [];
  const visibleIds = new Set<string>();

  const root = nodes.find((n) => n.category === 'root');
  if (root) {
    visibleNodes.push({
      data: root,
      x: -ROOT_WIDTH / 2,
      y: 0,
      width: ROOT_WIDTH,
      height: ROOT_HEIGHT,
    });
    visibleIds.add(root.id);
  }

  let currentY = ROOT_HEIGHT + 72;

  // Order levels 1..11 vertically as a clean guided backbone with expandable branches
  for (let level = 1; level <= 11; level++) {
    const levelNodes = byLevel.get(level) ?? [];
    if (levelNodes.length === 0) continue;

    const groupNode = levelNodes.find((n) => n.isGroupHeader);
    const children = levelNodes.filter((n) => !n.isGroupHeader);

    if (groupNode) {
      visibleNodes.push({
        data: groupNode,
        x: -GROUP_WIDTH / 2,
        y: currentY,
        width: GROUP_WIDTH,
        height: GROUP_HEIGHT,
      });
      visibleIds.add(groupNode.id);

      const isCollapsed = collapsedGroups.has(groupNode.id);

      if (!isCollapsed && children.length > 0) {
        const childStartY = currentY + GROUP_HEIGHT + 52;
        const rows = Math.ceil(children.length / MAX_COLS_PER_GROUP);

        for (let row = 0; row < rows; row++) {
          const rowSlice = children.slice(
            row * MAX_COLS_PER_GROUP,
            (row + 1) * MAX_COLS_PER_GROUP,
          );
          const totalRowWidth =
            rowSlice.length * NODE_WIDTH + (rowSlice.length - 1) * (CHILD_X_GAP - NODE_WIDTH);
          const startX = -totalRowWidth / 2;

          rowSlice.forEach((child, colIndex) => {
            visibleNodes.push({
              data: child,
              x: startX + colIndex * CHILD_X_GAP,
              y: childStartY + row * SUB_ROW_Y_GAP,
              width: NODE_WIDTH,
              height: NODE_HEIGHT,
            });
            visibleIds.add(child.id);
          });
        }

        currentY = childStartY + rows * SUB_ROW_Y_GAP + 54;
      } else {
        currentY += LEVEL_Y_GAP;
      }
    } else {
      const totalWidth =
        children.length * NODE_WIDTH + (children.length - 1) * (CHILD_X_GAP - NODE_WIDTH);
      const startX = -totalWidth / 2;
      children.forEach((child, idx) => {
        visibleNodes.push({
          data: child,
          x: startX + idx * CHILD_X_GAP,
          y: currentY,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        });
        visibleIds.add(child.id);
      });
      currentY += LEVEL_Y_GAP;
    }
  }

  return { visibleNodes, visibleIds };
}

export function getConnectedNodeIds(
  selectedId: string | null,
  nodes: ArchitectureNodeData[],
  edges: ArchitectureEdgeSpec[],
): { connectedNodes: Set<string>; connectedEdges: Set<string> } {
  const connectedNodes = new Set<string>();
  const connectedEdges = new Set<string>();

  if (!selectedId) {
    return { connectedNodes, connectedEdges };
  }

  connectedNodes.add(selectedId);

  const selectedNode = nodes.find((n) => n.id === selectedId);
  if (selectedNode?.parentId) {
    connectedNodes.add(selectedNode.parentId);
  }
  if (selectedNode?.childrenIds) {
    for (const c of selectedNode.childrenIds) connectedNodes.add(c);
  }
  if (selectedNode?.relatedIds) {
    for (const r of selectedNode.relatedIds) connectedNodes.add(r);
  }

  for (const edge of edges) {
    if (edge.source === selectedId || edge.target === selectedId) {
      connectedEdges.add(edge.id);
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    }
  }

  return { connectedNodes, connectedEdges };
}

export function matchesFlowFilter(
  flows: FlowFilter[],
  activeFlow: FlowFilter,
): boolean {
  if (activeFlow === 'all') return true;
  return flows.includes(activeFlow);
}
