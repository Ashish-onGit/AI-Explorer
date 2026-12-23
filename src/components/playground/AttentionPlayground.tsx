import { useState } from 'react';
import { PlaygroundPanel } from '@/components/common/PlaygroundPanel';

const SENTENCE = ['The', 'animal', 'crossed', 'the', 'street', 'because', 'it', 'was', 'tired'];

// Illustrative causal attention weights (row i attends only to j <= i, each row sums to ~1.0)
const WEIGHTS: number[][] = [
  [1.0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.28, 0.72, 0, 0, 0, 0, 0, 0, 0],
  [0.10, 0.56, 0.34, 0, 0, 0, 0, 0, 0],
  [0.18, 0.14, 0.22, 0.46, 0, 0, 0, 0, 0],
  [0.06, 0.15, 0.32, 0.15, 0.32, 0, 0, 0, 0],
  [0.05, 0.18, 0.30, 0.05, 0.22, 0.20, 0, 0, 0],
  [0.04, 0.58, 0.06, 0.02, 0.14, 0.06, 0.10, 0, 0], // "it" strongly attends to "animal"
  [0.03, 0.22, 0.06, 0.02, 0.06, 0.12, 0.37, 0.12, 0],
  [0.03, 0.34, 0.04, 0.01, 0.04, 0.08, 0.28, 0.08, 0.10],
];

const NOTES: Record<number, string> = {
  6: '"it" sends a Query searching for a noun subject — it matches strongly with "animal" (0.58) over "street" (0.14) to resolve coreference!',
  8: '"tired" attends back to both "animal" (0.34) and "it" (0.28) because tiredness describes a living creature rather than a street.',
  2: '"crossed" attends heavily to its subject "animal" (0.56).',
};

export function AttentionPlayground() {
  const [selectedIdx, setSelectedIdx] = useState(6); // "it"
  const activeRow = WEIGHTS[selectedIdx];

  return (
    <PlaygroundPanel
      title="Self-Attention Visualizer (Causal)"
      description="Select any token to see how its Query attends only to itself and preceding tokens (future tokens are masked out with -∞ before softmax)."
      simulationNotice="Attention weights shown here are illustrative educational numbers demonstrating causal coreference behavior — not extracted from a live GPT model."
    >
      <div className="space-y-5">
        {/* Selectable token pills */}
        <div>
          <div className="mb-2 text-xs font-medium text-[#A1A1AA]">
            Click a token to inspect what it attends to:
          </div>
          <div className="flex flex-wrap gap-2">
            {SENTENCE.map((tok, i) => {
              const isSelected = i === selectedIdx;
              const isFuture = i > selectedIdx;
              const weight = activeRow[i];

              return (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`relative rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    isSelected
                      ? 'border-[#F9A8D4] bg-[#F9A8D4]/20 text-[#F4F4F5] ring-2 ring-[#F9A8D4]/30'
                      : isFuture
                        ? 'border-white/[0.05] bg-[#101116] text-[#52525B] line-through'
                        : 'border-white/[0.1] bg-[#181A23] text-[#F4F4F5] hover:border-[#F9A8D4]/40'
                  }`}
                  style={
                    !isSelected && !isFuture
                      ? {
                          backgroundColor: `rgba(249, 168, 212, ${Math.min(0.65, weight * 0.95)})`,
                        }
                      : undefined
                  }
                >
                  <span>{tok}</span>
                  {!isFuture && (
                    <span className="ml-1.5 font-mono text-[10px] opacity-80">
                      {Math.round(weight * 100)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlight note */}
        <div className="rounded-xl border border-[#F9A8D4]/25 bg-[#F9A8D4]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#E4E4E7]">
          <strong className="text-[#F9A8D4]">
            Query token &ldquo;{SENTENCE[selectedIdx]}&rdquo;:
          </strong>{' '}
          {NOTES[selectedIdx] ??
            `Attends across tokens 0 through ${selectedIdx}. Future tokens (${selectedIdx + 1}..${SENTENCE.length - 1}) receive exact 0% weight due to causal masking.`}
        </div>

        {/* Full causal matrix */}
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#101116] p-4">
          <div className="mb-3 text-xs font-semibold text-[#F4F4F5]">
            Simplified Causal Attention Matrix (rows = Query, cols = Key)
          </div>
          <table className="w-full min-w-[560px] border-separate border-spacing-1 text-center text-[11px]">
            <thead>
              <tr>
                <th className="w-20 text-left font-mono text-[10px] text-[#71717A]">Q \ K</th>
                {SENTENCE.map((tok, j) => (
                  <th key={j} className="px-1 py-1 font-medium text-[#A1A1AA]">
                    {tok}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SENTENCE.map((rowTok, i) => (
                <tr
                  key={i}
                  onClick={() => setSelectedIdx(i)}
                  className={`cursor-pointer ${i === selectedIdx ? 'ring-1 ring-[#F9A8D4]/60' : ''}`}
                >
                  <td className="px-1 py-1.5 text-left font-medium text-[#F4F4F5]">{rowTok}</td>
                  {WEIGHTS[i].map((w, j) => {
                    const masked = j > i;
                    return (
                      <td
                        key={j}
                        className="rounded-md px-1 py-1.5 font-mono text-[10px] transition"
                        style={{
                          backgroundColor: masked
                            ? 'rgba(255,255,255,0.02)'
                            : `rgba(249, 168, 212, ${0.08 + w * 0.85})`,
                          color: masked ? '#3F3F46' : w > 0.4 ? '#101116' : '#F4F4F5',
                          fontWeight: w > 0.35 ? 600 : 400,
                        }}
                      >
                        {masked ? '—' : w.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mini Q/K/V legend */}
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { t: 'Query (Q)', d: 'What information this token is actively looking for.' },
            { t: 'Key (K)', d: 'What relevant clue each earlier token advertises.' },
            { t: 'Value (V)', d: 'Actual content combined using the softmax weights above.' },
          ].map((item) => (
            <div
              key={item.t}
              className="rounded-xl border border-white/[0.07] bg-[#101116]/70 p-3"
            >
              <div className="text-xs font-semibold text-[#F9A8D4]">{item.t}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">{item.d}</p>
            </div>
          ))}
        </div>
      </div>
    </PlaygroundPanel>
  );
}
