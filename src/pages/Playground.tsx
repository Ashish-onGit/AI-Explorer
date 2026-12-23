import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Scissors,
  Grid2x2,
  Move3d,
  Eye,
  BarChart3,
  Play,
  Radio,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { TokenizationPlayground } from '@/components/playground/TokenizationPlayground';
import { EmbeddingPlayground } from '@/components/playground/EmbeddingPlayground';
import { Embedding2DExplorer } from '@/components/playground/Embedding2DExplorer';
import { AttentionPlayground } from '@/components/playground/AttentionPlayground';
import { PredictionPlayground } from '@/components/playground/PredictionPlayground';
import { GenerationPlayground } from '@/components/playground/GenerationPlayground';
import { StreamingPlayground } from '@/components/playground/StreamingPlayground';

type PlaygroundTab =
  | 'tokenization'
  | 'embeddings'
  | 'embedding2d'
  | 'attention'
  | 'prediction'
  | 'generation'
  | 'streaming';

const TABS: Array<{
  id: PlaygroundTab;
  label: string;
  color: string;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}> = [
  { id: 'tokenization', label: 'Tokenization', color: '#67E8F9', Icon: Scissors },
  { id: 'embeddings', label: 'Embeddings', color: '#A78BFA', Icon: Grid2x2 },
  { id: 'embedding2d', label: '2D Vector Space', color: '#FDE68A', Icon: Move3d },
  { id: 'attention', label: 'Self-Attention', color: '#F9A8D4', Icon: Eye },
  { id: 'prediction', label: 'Next Token', color: '#86EFAC', Icon: BarChart3 },
  { id: 'generation', label: 'Generation Loop', color: '#FDBA74', Icon: Play },
  { id: 'streaming', label: 'SSE Streaming', color: '#93C5FD', Icon: Radio },
];

export default function Playground() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as PlaygroundTab | null;
  const activeTab: PlaygroundTab = TABS.some((t) => t.id === rawTab)
    ? (rawTab as PlaygroundTab)
    : 'tokenization';

  const setTab = (id: PlaygroundTab) => setSearchParams({ tab: id });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <PageHeader
        eyebrow="Interactive Lab"
        eyebrowColor="pink"
        title="Practical AI Playground"
        description="Experiment directly with simplified simulations of tokenization, embeddings, self-attention, temperature scaling, autoregressive decoding, and frontend streaming."
      />

      {/* Tab Navigation */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Playground experiments"
      >
        {TABS.map((tab) => {
          const active = tab.id === activeTab;
          const Icon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? 'border-white/25 bg-[#202330] text-[#F4F4F5] shadow-md'
                  : 'border-white/[0.08] bg-[#181A23] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#F4F4F5]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" style={{ color: tab.color }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Experiment */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {activeTab === 'tokenization' && <TokenizationPlayground />}
          {activeTab === 'embeddings' && <EmbeddingPlayground />}
          {activeTab === 'embedding2d' && <Embedding2DExplorer />}
          {activeTab === 'attention' && <AttentionPlayground />}
          {activeTab === 'prediction' && <PredictionPlayground />}
          {activeTab === 'generation' && <GenerationPlayground />}
          {activeTab === 'streaming' && <StreamingPlayground />}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
