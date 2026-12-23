import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  MarkerType,
} from '@xyflow/react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Search,
  UnfoldVertical,
  FoldVertical,
  Info,
} from 'lucide-react';
import {
  ARCHITECTURE_CATEGORIES,
  ARCHITECTURE_EDGES,
  ARCHITECTURE_NODES,
  getArchitectureNodeById,
} from '@/data/architectureNodes';
import { FlowFilter } from '@/types/architecture';
import {
  getConnectedNodeIds,
  layoutArchitectureTree,
  matchesFlowFilter,
} from '@/utils/graphUtils';
import { CustomArchNode, type ArchFlowNode } from './CustomArchNode';
import { NodeDetailPanel } from './NodeDetailPanel';

const nodeTypes = {
  archNode: CustomArchNode,
};

const FLOW_FILTERS: Array<{ id: FlowFilter; label: string; color: string }> = [
  { id: 'all', label: 'All Nodes', color: '#F4F4F5' },
  { id: 'execution', label: 'Execution Flow', color: '#67E8F9' },
  { id: 'training', label: 'Training Flow', color: '#86EFAC' },
  { id: 'rag', label: 'RAG Flow', color: '#FDE68A' },
  { id: 'frontend', label: 'Frontend Render', color: '#A78BFA' },
];

interface ArchitectureInnerProps {
  initialNodeId?: string | null;
}

function ArchitectureInner({ initialNodeId }: ArchitectureInnerProps) {
  const reactFlow = useReactFlow();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialNodeId ?? null);
  const [activeFlow, setActiveFlow] = useState<FlowFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLegend, setShowLegend] = useState(false);

  // Start with a few later branches collapsed so the initial view is crisp & approachable on first visit
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());

  const handleToggleCollapse = useCallback((groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

  const expandAll = () => setCollapsedGroups(new Set());
  const collapseAll = () => {
    const groups = ARCHITECTURE_NODES.filter((n) => n.isGroupHeader && n.category !== 'root').map(
      (n) => n.id,
    );
    setCollapsedGroups(new Set(groups));
  };

  const { visibleNodes, visibleIds } = useMemo(
    () => layoutArchitectureTree(ARCHITECTURE_NODES, collapsedGroups),
    [collapsedGroups],
  );

  const { connectedNodes, connectedEdges } = useMemo(
    () => getConnectedNodeIds(selectedNodeId, ARCHITECTURE_NODES, ARCHITECTURE_EDGES),
    [selectedNodeId],
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ARCHITECTURE_NODES.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [searchQuery]);

  const focusNode = useCallback(
    (nodeId: string) => {
      const target = getArchitectureNodeById(nodeId);
      if (!target) return;

      // Auto-expand parent group if collapsed
      if (target.parentId && collapsedGroups.has(target.parentId)) {
        setCollapsedGroups((prev) => {
          const next = new Set(prev);
          next.delete(target.parentId!);
          return next;
        });
      }

      setSelectedNodeId(nodeId);
      setSearchQuery('');

      setTimeout(() => {
        const { visibleNodes: updated } = layoutArchitectureTree(
          ARCHITECTURE_NODES,
          new Set(
            Array.from(collapsedGroups).filter((id) => id !== target.parentId),
          ),
        );
        const pos = updated.find((n) => n.data.id === nodeId);
        if (pos) {
          reactFlow.setCenter(pos.x + pos.width / 2, pos.y + pos.height / 2, {
            zoom: 1.05,
            duration: 500,
          });
        }
      }, 60);
    },
    [collapsedGroups, reactFlow],
  );

  useEffect(() => {
    if (initialNodeId) {
      focusNode(initialNodeId);
    } else {
      // Gently focus upper hierarchy on load so nodes are large & readable immediately
      const timer = setTimeout(() => {
        reactFlow.setCenter(0, 320, { zoom: 0.72, duration: 400 });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [initialNodeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const rfNodes: ArchFlowNode[] = useMemo(
    () =>
      visibleNodes.map((item) => {
        const arch = item.data;
        const inFlow = matchesFlowFilter(arch.flows, activeFlow);
        const isSelected = selectedNodeId === arch.id;
        const isConnected = connectedNodes.has(arch.id);

        const isDimmed =
          (activeFlow !== 'all' && !inFlow) ||
          (selectedNodeId !== null && !isConnected);

        return {
          id: arch.id,
          type: 'archNode',
          position: { x: item.x, y: item.y },
          data: {
            arch,
            isSelected,
            isConnected,
            isDimmed,
            isCollapsed: collapsedGroups.has(arch.id),
            childCount: arch.childrenIds?.length ?? 0,
            onToggleCollapse: handleToggleCollapse,
          },
          draggable: false,
        };
      }),
    [
      visibleNodes,
      activeFlow,
      selectedNodeId,
      connectedNodes,
      collapsedGroups,
      handleToggleCollapse,
    ],
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      ARCHITECTURE_EDGES.filter(
        (e) => visibleIds.has(e.source) && visibleIds.has(e.target),
      ).map((e) => {
        const targetNode = getArchitectureNodeById(e.target);
        const cat = targetNode ? ARCHITECTURE_CATEGORIES[targetNode.category] : undefined;
        const inFlow = matchesFlowFilter(e.flows, activeFlow);
        const isConnected = connectedEdges.has(e.id);
        const isDimmed =
          (activeFlow !== 'all' && !inFlow) ||
          (selectedNodeId !== null && !isConnected);

        const strokeColor =
          isConnected && cat
            ? cat.hex
            : activeFlow !== 'all' && inFlow
              ? FLOW_FILTERS.find((f) => f.id === activeFlow)?.color ?? '#A78BFA'
              : e.dashed
                ? '#67E8F9'
                : 'rgba(255,255,255,0.2)';

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          type: e.dashed ? 'default' : 'smoothstep',
          animated: (activeFlow !== 'all' && inFlow) || isConnected,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: strokeColor,
          },
          style: {
            stroke: strokeColor,
            strokeWidth: isConnected ? 2.4 : e.dashed ? 1.6 : 1.4,
            strokeDasharray: e.dashed ? '5 4' : undefined,
            opacity: isDimmed ? 0.14 : e.dashed ? 0.85 : 0.72,
          },
          labelStyle: {
            fill: '#F4F4F5',
            fontSize: 10,
            fontWeight: 500,
          },
          labelBgStyle: {
            fill: '#181A23',
            fillOpacity: 0.9,
          },
        };
      }),
    [visibleIds, activeFlow, selectedNodeId, connectedEdges],
  );

  const selectedNode = selectedNodeId ? getArchitectureNodeById(selectedNodeId) ?? null : null;

  const handleReset = () => {
    setSelectedNodeId(null);
    setActiveFlow('all');
    setSearchQuery('');
    expandAll();
    setTimeout(() => reactFlow.setCenter(0, 320, { zoom: 0.72, duration: 450 }), 60);
  };

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden bg-[#101116] lg:h-[calc(100vh-4rem)]">
      {/* Top Floating Control Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Search Node */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to node (e.g. Softmax)..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#181A23]/95 py-2 pl-9 pr-3 text-xs text-[#F4F4F5] placeholder-[#71717A] shadow-lg backdrop-blur outline-none focus:border-[#A78BFA]/50"
            />
            {searchMatches.length > 0 && (
              <ul className="absolute left-0 right-0 top-full mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-white/[0.12] bg-[#181A23] p-1.5 shadow-2xl">
                {searchMatches.map((match) => {
                  const cat = ARCHITECTURE_CATEGORIES[match.category];
                  return (
                    <li key={match.id}>
                      <button
                        type="button"
                        onClick={() => focusNode(match.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-white/[0.06]"
                      >
                        <span className="truncate font-medium text-[#F4F4F5]">{match.title}</span>
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 text-[10px]"
                          style={{ backgroundColor: `${cat.hex}18`, color: cat.hex }}
                        >
                          {cat.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Flow Highlight Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#181A23]/95 p-1 shadow-lg backdrop-blur">
            {FLOW_FILTERS.map((flow) => {
              const active = activeFlow === flow.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setActiveFlow(flow.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? 'bg-white/[0.12] text-[#F4F4F5]'
                      : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#F4F4F5]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: flow.color }}
                  />
                  <span>{flow.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Graph Stats Chip */}
        <div className="pointer-events-auto flex items-center gap-2 text-[11px] text-[#A1A1AA]">
          <span className="rounded-lg border border-white/[0.07] bg-[#181A23]/85 px-2.5 py-1 backdrop-blur">
            {visibleNodes.length}/{ARCHITECTURE_NODES.length} nodes visible · Tap any node to inspect
          </span>
        </div>
      </div>

      {/* Canvas */}
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        minZoom={0.18}
        maxZoom={2.0}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: 'smoothstep' }}
        className="bg-[#101116]"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="rgba(255,255,255,0.06)" />
        <MiniMap
          className="hidden md:block"
          pannable
          zoomable
          nodeColor={(n) => {
            const payload = n.data as { arch?: { category: string } };
            const cat = payload?.arch ? ARCHITECTURE_CATEGORIES[payload.arch.category] : undefined;
            return cat?.hex ?? '#A78BFA';
          }}
          maskColor="rgba(16, 17, 22, 0.72)"
        />
      </ReactFlow>

      {/* Bottom Left Controls */}
      <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#181A23]/95 p-1.5 shadow-xl backdrop-blur">
        <button
          type="button"
          onClick={() => reactFlow.zoomIn({ duration: 200 })}
          title="Zoom in"
          aria-label="Zoom in"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => reactFlow.zoomOut({ duration: 200 })}
          title="Zoom out"
          aria-label="Zoom out"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => reactFlow.fitView({ padding: 0.14, duration: 400 })}
          title="Fit to screen"
          aria-label="Fit to screen"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          title="Reset view"
          aria-label="Reset view"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <div className="mx-0.5 h-5 w-px bg-white/[0.1]" />
        <button
          type="button"
          onClick={expandAll}
          title="Expand all branches"
          aria-label="Expand all branches"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <UnfoldVertical className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={collapseAll}
          title="Collapse all branches"
          aria-label="Collapse all branches"
          className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
        >
          <FoldVertical className="h-4 w-4" />
        </button>
        <div className="mx-0.5 h-5 w-px bg-white/[0.1]" />
        <button
          type="button"
          onClick={() => setShowLegend((s) => !s)}
          title="Toggle color legend"
          aria-label="Toggle color legend"
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition ${
            showLegend
              ? 'bg-[#A78BFA]/20 text-[#A78BFA]'
              : 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-[#F4F4F5]'
          }`}
        >
          <Info className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Legend</span>
        </button>
      </div>

      {/* Color Legend Popover */}
      {showLegend && (
        <div className="absolute bottom-16 left-4 z-20 w-64 rounded-2xl border border-white/[0.1] bg-[#181A23]/95 p-3.5 shadow-2xl backdrop-blur">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
            Category Color Legend
          </div>
          <ul className="grid grid-cols-1 gap-1.5">
            {Object.values(ARCHITECTURE_CATEGORIES)
              .filter((c) => c.id !== 'root')
              .map((cat) => (
                <li key={cat.id} className="flex items-center gap-2 text-xs text-[#D4D4D8]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.hex }}
                  />
                  <span className="truncate">{cat.label}</span>
                  <span className="ml-auto font-mono text-[10px] text-[#71717A]">
                    L{cat.level}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}

      {/* Selected Node Detail Drawer / Bottom Sheet */}
      <NodeDetailPanel
        node={selectedNode}
        onClose={() => setSelectedNodeId(null)}
        onSelectNode={focusNode}
      />
    </div>
  );
}

export function ArchitectureCanvas({ initialNodeId }: { initialNodeId?: string | null }) {
  return (
    <ReactFlowProvider>
      <ArchitectureInner initialNodeId={initialNodeId} />
    </ReactFlowProvider>
  );
}
