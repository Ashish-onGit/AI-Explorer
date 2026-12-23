import { motion, AnimatePresence } from 'framer-motion';
import { Difficulty, ProgressiveExplanation } from '@/types/learning';
import { useProgress } from '@/hooks/useProgress';
import { Sparkles, Layers, Cpu } from 'lucide-react';
import { MarkdownRenderer } from '@/components/common/MarkdownRenderer';

interface ExplanationLevelsProps {
  levels: ProgressiveExplanation;
}

const TABS: Array<{
  id: Difficulty;
  label: string;
  subtitle: string;
  color: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'beginner',
    label: 'Beginner',
    subtitle: 'What & why',
    color: '#86EFAC',
    Icon: Sparkles,
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    subtitle: 'How it connects',
    color: '#67E8F9',
    Icon: Layers,
  },
  {
    id: 'advanced',
    label: 'Advanced',
    subtitle: 'Engineering depth',
    color: '#FDBA74',
    Icon: Cpu,
  },
];

export function ExplanationLevels({ levels }: ExplanationLevelsProps) {
  const { explanationLevel, setExplanationLevel } = useProgress();
  const activeTab = TABS.find((t) => t.id === explanationLevel) ?? TABS[0];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#181A23] p-4 md:p-5">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#F4F4F5]">Progressive Depth</h3>
          <p className="text-xs text-[#A1A1AA]">
            Switch explanation depth without losing your place.
          </p>
        </div>
        <div
          className="inline-flex rounded-xl border border-white/[0.08] bg-[#101116] p-1"
          role="tablist"
          aria-label="Explanation level"
        >
          {TABS.map((tab) => {
            const active = tab.id === explanationLevel;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setExplanationLevel(tab.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
                  active ? 'text-[#101116]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explanation-level-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: tab.color }}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={explanationLevel}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="rounded-xl border border-white/[0.06] bg-[#101116]/60 p-4"
          style={{ borderLeftWidth: '3px', borderLeftColor: activeTab.color }}
        >
          <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: activeTab.color }}>
            Level {TABS.findIndex((t) => t.id === explanationLevel) + 1} · {activeTab.subtitle}
          </div>
          <MarkdownRenderer content={levels[explanationLevel]} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
