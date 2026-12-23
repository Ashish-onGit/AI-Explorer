import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import { ArchitectureNodeData } from '@/types/architecture';
import { ARCHITECTURE_CATEGORIES } from '@/data/architectureNodes';

export interface CustomNodePayload {
  arch: ArchitectureNodeData;
  isSelected: boolean;
  isConnected: boolean;
  isDimmed: boolean;
  isCollapsed: boolean;
  childCount: number;
  onToggleCollapse: (id: string) => void;
  [key: string]: unknown;
}

export type ArchFlowNode = Node<CustomNodePayload, 'archNode'>;

function CustomArchNodeComponent({ data }: NodeProps<ArchFlowNode>) {
  const { arch, isSelected, isConnected, isDimmed, isCollapsed, childCount, onToggleCollapse } =
    data;
  const cat = ARCHITECTURE_CATEGORIES[arch.category] ?? ARCHITECTURE_CATEGORIES.root;
  const isRoot = arch.category === 'root';
  const isGroup = Boolean(arch.isGroupHeader && !isRoot);

  const opacityClass = isDimmed ? 'opacity-25 hover:opacity-75' : 'opacity-100';

  return (
    <div
      className={`group relative flex flex-col justify-center rounded-xl border transition-all duration-200 ${opacityClass} ${
        isRoot
          ? 'min-h-[82px] w-[280px] px-5 py-3.5 text-center'
          : isGroup
            ? 'min-h-[72px] w-[248px] px-4 py-3'
            : 'min-h-[62px] w-[216px] px-3.5 py-2.5'
      }`}
      style={{
        backgroundColor: isRoot
          ? '#231F36'
          : isGroup
            ? '#1E2130'
            : isSelected
              ? '#262A3C'
              : '#181A23',
        borderColor: isSelected
          ? cat.hex
          : isConnected
            ? `${cat.hex}AA`
            : isRoot || isGroup
              ? cat.borderTint
              : 'rgba(255,255,255,0.09)',
        boxShadow: isSelected
          ? `0 0 0 2px ${cat.hex}40, 0 8px 28px -6px ${cat.hex}35`
          : isRoot
            ? `0 0 28px -10px ${cat.hex}55`
            : '0 4px 16px rgba(0,0,0,0.22)',
      }}
    >
      {!isRoot && (
        <Handle
          type="target"
          position={Position.Top}
          className="!h-2 !w-2 !border-0 !opacity-60"
          style={{ backgroundColor: cat.hex }}
        />
      )}

      {isRoot ? (
        <div className="flex flex-col items-center gap-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#A78BFA]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#A78BFA]">
            <Sparkles className="h-3 w-3" />
            End-to-End Architecture
          </div>
          <div className="text-[15px] font-semibold tracking-tight text-[#F4F4F5]">
            {arch.title}
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: cat.hex }}
              />
              <span
                className="truncate text-[10px] font-medium uppercase tracking-wide"
                style={{ color: cat.hex }}
              >
                {cat.label}
              </span>
            </div>
            <div
              className={`leading-snug text-[#F4F4F5] ${
                isGroup ? 'text-[13.5px] font-semibold' : 'text-[12.5px] font-medium'
              }`}
            >
              {arch.title}
            </div>
          </div>

          {isGroup && childCount > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapse(arch.id);
              }}
              aria-label={isCollapsed ? 'Expand branch' : 'Collapse branch'}
              title={isCollapsed ? `Expand (${childCount} nodes)` : 'Collapse branch'}
              className="nodrag nopan mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.1] bg-[#101116]/70 text-[#A1A1AA] transition hover:border-white/[0.25] hover:text-[#F4F4F5]"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      )}

      {isGroup && isCollapsed && childCount > 0 && (
        <div
          className="mt-1.5 inline-flex w-fit items-center rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px]"
          style={{ color: cat.hex }}
        >
          +{childCount} collapsed nodes
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !opacity-60"
        style={{ backgroundColor: cat.hex }}
      />
    </div>
  );
}

export const CustomArchNode = memo(CustomArchNodeComponent);
