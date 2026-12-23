import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { PlaygroundPanel } from '@/components/common/PlaygroundPanel';

interface TokenVector {
  token: string;
  id: number;
  group: string;
  color: string;
  vector: number[]; // Illustrative 6D coordinates
}

const TOKENS: TokenVector[] = [
  { token: 'king', id: 101, group: 'Royalty', color: '#A78BFA', vector: [0.92, 0.85, 0.21, 0.14, 0.78, 0.18] },
  { token: 'queen', id: 102, group: 'Royalty', color: '#A78BFA', vector: [0.89, 0.88, 0.19, 0.12, 0.24, 0.21] },
  { token: 'cat', id: 204, group: 'Animal', color: '#67E8F9', vector: [0.18, 0.14, 0.94, 0.86, 0.31, 0.12] },
  { token: 'kitten', id: 205, group: 'Animal', color: '#67E8F9', vector: [0.21, 0.16, 0.91, 0.89, 0.29, 0.14] },
  { token: 'react', id: 310, group: 'Tech', color: '#86EFAC', vector: [0.12, 0.22, 0.08, 0.15, 0.42, 0.95] },
  { token: 'python', id: 311, group: 'Tech', color: '#86EFAC', vector: [0.15, 0.19, 0.16, 0.12, 0.45, 0.91] },
];

const DIMS = ['d₀', 'd₁', 'd₂', 'd₃', 'd₄', 'd₅'];

function cosine(a: number[], b: number[]): number {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (magA * magB);
}

export function EmbeddingPlayground() {
  const [selectedId, setSelectedId] = useState(TOKENS[0].id);
  const selected = TOKENS.find((t) => t.id === selectedId) ?? TOKENS[0];

  const chartData = useMemo(
    () => selected.vector.map((value, i) => ({ dim: DIMS[i], value })),
    [selected],
  );

  const similarities = useMemo(
    () =>
      TOKENS.filter((t) => t.id !== selected.id)
        .map((t) => ({ ...t, score: cosine(selected.vector, t.vector) }))
        .sort((a, b) => b.score - a.score),
    [selected],
  );

  return (
    <PlaygroundPanel
      title="Embedding Visualizer"
      description="Click any token below to inspect how its integer Token ID looks up a dense floating-point vector and see which other tokens sit closest via cosine similarity."
      simulationNotice="These 6-dimensional numbers are hand-crafted illustrative values to build geometric intuition. Real LLMs learn dense vectors with hundreds to thousands of dimensions."
    >
      <div className="space-y-5">
        {/* Token buttons */}
        <div className="flex flex-wrap gap-2">
          {TOKENS.map((tok) => {
            const active = tok.id === selected.id;
            return (
              <button
                key={tok.id}
                type="button"
                onClick={() => setSelectedId(tok.id)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs transition ${
                  active
                    ? 'border-white/30 bg-[#202330] text-[#F4F4F5] shadow-md'
                    : 'border-white/[0.08] bg-[#101116] text-[#A1A1AA] hover:border-white/[0.18] hover:text-[#F4F4F5]'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tok.color }} />
                <span className="font-semibold">{tok.token}</span>
                <span className="font-mono text-[10px] text-[#71717A]">ID {tok.id}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Vector readout & chart */}
          <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-[#A1A1AA]">
                  Token <strong className="text-[#F4F4F5]">&ldquo;{selected.token}&rdquo;</strong> · ID{' '}
                  <span className="font-mono text-[#67E8F9]">{selected.id}</span>
                </div>
                <div className="mt-1 font-mono text-xs text-[#D4D4D8]">
                  [{selected.vector.map((v) => v.toFixed(2)).join(', ')}]
                </div>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: `${selected.color}20`, color: selected.color }}
              >
                {selected.group}
              </span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <XAxis dataKey="dim" stroke="#71717A" fontSize={11} />
                  <YAxis domain={[0, 1]} stroke="#71717A" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#181A23',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F4F4F5',
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={selected.color} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Nearest neighbors */}
          <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
            <div className="mb-3 text-xs font-semibold text-[#F4F4F5]">
              Cosine Similarity to &ldquo;{selected.token}&rdquo;
            </div>
            <div className="space-y-3">
              {similarities.map((item) => {
                const pct = Math.round(item.score * 100);
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-[#D4D4D8]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.token}
                        <span className="font-mono text-[10px] text-[#71717A]">
                          ({item.group})
                        </span>
                      </span>
                      <span className="font-mono text-[#F4F4F5]">{item.score.toFixed(3)}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PlaygroundPanel>
  );
}
