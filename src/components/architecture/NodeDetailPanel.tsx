import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Link2,
  Lightbulb,
  Layers,
} from 'lucide-react';
import { ArchitectureNodeData } from '@/types/architecture';
import {
  ARCHITECTURE_CATEGORIES,
  ARCHITECTURE_NODES,
  getArchitectureNodeById,
} from '@/data/architectureNodes';

interface NodeDetailPanelProps {
  node: ArchitectureNodeData | null;
  onClose: () => void;
  onSelectNode: (id: string) => void;
}

export function NodeDetailPanel({ node, onClose, onSelectNode }: NodeDetailPanelProps) {
  const leafSequence = ARCHITECTURE_NODES.filter((n) => !n.isGroupHeader || n.category === 'root');
  const idx = node ? leafSequence.findIndex((n) => n.id === node.id) : -1;
  const prevNode = idx > 0 ? leafSequence[idx - 1] : undefined;
  const nextNode = idx >= 0 && idx < leafSequence.length - 1 ? leafSequence[idx + 1] : undefined;

  const cat = node ? ARCHITECTURE_CATEGORIES[node.category] : undefined;

  const parentNode = node?.parentId ? getArchitectureNodeById(node.parentId) : undefined;
  const childNodes = (node?.childrenIds ?? [])
    .map((id) => getArchitectureNodeById(id))
    .filter((n): n is ArchitectureNodeData => Boolean(n));
  const relatedNodes = (node?.relatedIds ?? [])
    .map((id) => getArchitectureNodeById(id))
    .filter((n): n is ArchitectureNodeData => Boolean(n));

  return (
    <AnimatePresence>
      {node && cat && (
        <>
          {/* Mobile backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
          />

          {/* Panel: bottom sheet on mobile, right drawer on desktop */}
          <motion.aside
            key="node-detail"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[82vh] flex-col rounded-t-3xl border border-white/[0.12] bg-[#181A23] shadow-2xl lg:inset-y-0 lg:left-auto lg:right-0 lg:top-16 lg:max-h-[calc(100vh-4rem)] lg:w-[370px] lg:rounded-none lg:border-b-0 lg:border-r-0 lg:border-t-0"
            aria-label="Node details"
          >
            {/* Mobile grabber */}
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/15 lg:hidden" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      borderColor: `${cat.hex}40`,
                      backgroundColor: `${cat.hex}14`,
                      color: cat.hex,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: cat.hex }}
                    />
                    {cat.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A]">
                    Level {node.level}
                  </span>
                </div>
                <h2 className="text-lg font-semibold leading-snug text-[#F4F4F5]">{node.title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F4F4F5]"
                aria-label="Close detail panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <p className="text-sm leading-relaxed text-[#D4D4D8]">{node.description}</p>

              {node.keyTakeaway && (
                <div className="rounded-xl border border-[#A78BFA]/25 bg-[#A78BFA]/[0.07] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#A78BFA]">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Key Takeaway
                  </div>
                  <p className="text-xs leading-relaxed text-[#D4D4D8]">{node.keyTakeaway}</p>
                </div>
              )}

              {node.example && (
                <div className="rounded-xl border border-white/[0.07] bg-[#101116]/60 p-3.5">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Example
                  </div>
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">{node.example}</p>
                </div>
              )}

              {node.moduleId && (
                <Link
                  to={
                    node.topicId
                      ? `/learn/${node.moduleId}?topic=${node.topicId}`
                      : `/learn/${node.moduleId}`
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#101116] transition hover:opacity-90"
                  style={{ backgroundColor: cat.hex }}
                >
                  <BookOpen className="h-4 w-4" />
                  Open Complete Lesson
                </Link>
              )}

              {/* Flow tags */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                  <Layers className="h-3 w-3" />
                  Appears in flows
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {node.flows.map((flow) => (
                    <span
                      key={flow}
                      className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] capitalize text-[#A1A1AA]"
                    >
                      {flow}
                    </span>
                  ))}
                </div>
              </div>

              {/* Connected parent / children */}
              {parentNode && (
                <div>
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Parent Stage
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectNode(parentNode.id)}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#202330] px-3 py-2 text-left text-xs font-medium text-[#F4F4F5] transition hover:border-white/[0.2]"
                  >
                    ↑ {parentNode.title}
                  </button>
                </div>
              )}

              {childNodes.length > 0 && (
                <div>
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Connected Sub-concepts ({childNodes.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {childNodes.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => onSelectNode(child.id)}
                        className="rounded-lg border border-white/[0.08] bg-[#202330] px-2.5 py-1.5 text-xs text-[#D4D4D8] transition hover:border-white/[0.2] hover:text-[#F4F4F5]"
                      >
                        {child.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {relatedNodes.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    <Link2 className="h-3 w-3" />
                    Related Concepts
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {relatedNodes.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectNode(rel.id)}
                        className="rounded-lg border border-[#67E8F9]/25 bg-[#67E8F9]/[0.07] px-2.5 py-1.5 text-xs text-[#67E8F9] transition hover:bg-[#67E8F9]/[0.14]"
                      >
                        {rel.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer prev/next */}
            <div className="grid grid-cols-2 gap-2 border-t border-white/[0.08] bg-[#14161E] px-4 py-3">
              <button
                type="button"
                disabled={!prevNode}
                onClick={() => prevNode && onSelectNode(prevNode.id)}
                className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-[#D4D4D8] transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{prevNode ? prevNode.title : 'Start'}</span>
              </button>
              <button
                type="button"
                disabled={!nextNode}
                onClick={() => nextNode && onSelectNode(nextNode.id)}
                className="flex items-center justify-end gap-1.5 rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-[#D4D4D8] transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span className="truncate">{nextNode ? nextNode.title : 'End'}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
