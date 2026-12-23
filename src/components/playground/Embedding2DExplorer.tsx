import { useMemo, useRef, useState } from 'react';
import { RotateCcw, Move } from 'lucide-react';
import { PlaygroundPanel } from '@/components/common/PlaygroundPanel';

type ClusterName = 'Animals' | 'Royalty' | 'Code' | 'Cities';

interface WordPoint {
  id: string;
  word: string;
  cluster: ClusterName;
  color: string;
  x: number; // -1 to 1
  y: number; // -1 to 1
}

const CLUSTER_COLORS: Record<ClusterName, string> = {
  Animals: '#67E8F9',
  Royalty: '#A78BFA',
  Code: '#86EFAC',
  Cities: '#FDBA74',
};

const INITIAL_WORDS: WordPoint[] = [
  // Animals (top-left quadrant)
  { id: 'cat', word: 'cat', cluster: 'Animals', color: CLUSTER_COLORS.Animals, x: -0.68, y: 0.56 },
  { id: 'kitten', word: 'kitten', cluster: 'Animals', color: CLUSTER_COLORS.Animals, x: -0.58, y: 0.68 },
  { id: 'dog', word: 'dog', cluster: 'Animals', color: CLUSTER_COLORS.Animals, x: -0.76, y: 0.36 },
  { id: 'puppy', word: 'puppy', cluster: 'Animals', color: CLUSTER_COLORS.Animals, x: -0.62, y: 0.41 },
  { id: 'tiger', word: 'tiger', cluster: 'Animals', color: CLUSTER_COLORS.Animals, x: -0.84, y: 0.64 },

  // Royalty (top-right quadrant)
  { id: 'king', word: 'king', cluster: 'Royalty', color: CLUSTER_COLORS.Royalty, x: 0.62, y: 0.64 },
  { id: 'queen', word: 'queen', cluster: 'Royalty', color: CLUSTER_COLORS.Royalty, x: 0.72, y: 0.52 },
  { id: 'prince', word: 'prince', cluster: 'Royalty', color: CLUSTER_COLORS.Royalty, x: 0.54, y: 0.72 },
  { id: 'crown', word: 'crown', cluster: 'Royalty', color: CLUSTER_COLORS.Royalty, x: 0.8, y: 0.66 },
  { id: 'throne', word: 'throne', cluster: 'Royalty', color: CLUSTER_COLORS.Royalty, x: 0.76, y: 0.38 },

  // Code (bottom-left quadrant)
  { id: 'react', word: 'react', cluster: 'Code', color: CLUSTER_COLORS.Code, x: -0.66, y: -0.54 },
  { id: 'python', word: 'python', cluster: 'Code', color: CLUSTER_COLORS.Code, x: -0.52, y: -0.66 },
  { id: 'typescript', word: 'typescript', cluster: 'Code', color: CLUSTER_COLORS.Code, x: -0.74, y: -0.44 },
  { id: 'api', word: 'api', cluster: 'Code', color: CLUSTER_COLORS.Code, x: -0.44, y: -0.48 },
  { id: 'compiler', word: 'compiler', cluster: 'Code', color: CLUSTER_COLORS.Code, x: -0.78, y: -0.68 },

  // Cities (bottom-right quadrant)
  { id: 'delhi', word: 'delhi', cluster: 'Cities', color: CLUSTER_COLORS.Cities, x: 0.62, y: -0.54 },
  { id: 'tokyo', word: 'tokyo', cluster: 'Cities', color: CLUSTER_COLORS.Cities, x: 0.76, y: -0.42 },
  { id: 'paris', word: 'paris', cluster: 'Cities', color: CLUSTER_COLORS.Cities, x: 0.48, y: -0.64 },
  { id: 'london', word: 'london', cluster: 'Cities', color: CLUSTER_COLORS.Cities, x: 0.58, y: -0.74 },
  { id: 'mumbai', word: 'mumbai', cluster: 'Cities', color: CLUSTER_COLORS.Cities, x: 0.74, y: -0.64 },
];

const VIEW_SIZE = 440;
const PAD = 30;
const HALF = VIEW_SIZE / 2;
const SCALE = HALF - PAD;

function toSvgX(x: number): number {
  return HALF + x * SCALE;
}

function toSvgY(y: number): number {
  return HALF - y * SCALE;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function vectorStats(a: WordPoint, b: WordPoint) {
  const dot = a.x * b.x + a.y * b.y;
  const magA = Math.hypot(a.x, a.y) || 1e-9;
  const magB = Math.hypot(b.x, b.y) || 1e-9;
  const cos = clamp(dot / (magA * magB), -1, 1);
  const angleRad = Math.acos(cos);
  const angleDeg = (angleRad * 180) / Math.PI;
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return { dot, cos, angleDeg, dist, magA, magB };
}

function describeArc(a: WordPoint, b: WordPoint, radius = 46): string {
  const angA = Math.atan2(-a.y, a.x); // SVG Y inverted
  const angB = Math.atan2(-b.y, b.x);
  let diff = angB - angA;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const sweepFlag = diff >= 0 ? 1 : 0;

  const startX = HALF + Math.cos(angA) * radius;
  const startY = HALF + Math.sin(angA) * radius;
  const endX = HALF + Math.cos(angB) * radius;
  const endY = HALF + Math.sin(angB) * radius;

  return `M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${radius} ${radius} 0 0 ${sweepFlag} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
}

export function Embedding2DExplorer() {
  const [words, setWords] = useState<WordPoint[]>(INITIAL_WORDS);
  const [activeClusters, setActiveClusters] = useState<Set<ClusterName>>(
    () => new Set(['Animals', 'Royalty', 'Code', 'Cities']),
  );
  const [wordAId, setWordAId] = useState('king');
  const [wordBId, setWordBId] = useState('queen');
  const [assignNext, setAssignNext] = useState<'A' | 'B'>('A');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);

  const visibleWords = useMemo(
    () => words.filter((w) => activeClusters.has(w.cluster)),
    [words, activeClusters],
  );

  const wordA = words.find((w) => w.id === wordAId) ?? words[0];
  const wordB = words.find((w) => w.id === wordBId) ?? words[1];
  const stats = useMemo(() => vectorStats(wordA, wordB), [wordA, wordB]);

  const nearestToA = useMemo(
    () =>
      visibleWords
        .filter((w) => w.id !== wordA.id)
        .map((w) => ({ word: w, cos: vectorStats(wordA, w).cos }))
        .sort((u, v) => v.cos - u.cos)
        .slice(0, 5),
    [visibleWords, wordA],
  );

  const updatePointerPos = (clientX: number, clientY: number, id: string) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * VIEW_SIZE;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_SIZE;
    const x = clamp((sx - HALF) / SCALE, -0.98, 0.98);
    const y = clamp((HALF - sy) / SCALE, -0.98, 0.98);

    setWords((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  };

  const toggleCluster = (cluster: ClusterName) => {
    setActiveClusters((prev) => {
      const next = new Set(prev);
      if (next.has(cluster) && next.size > 1) {
        next.delete(cluster);
      } else {
        next.add(cluster);
      }
      return next;
    });
  };

  const handleSelectWord = (id: string) => {
    if (assignNext === 'A') {
      setWordAId(id);
      setAssignNext('B');
    } else {
      setWordBId(id);
      setAssignNext('A');
    }
  };

  const handleReset = () => {
    setWords(INITIAL_WORDS);
    setWordAId('king');
    setWordBId('queen');
    setActiveClusters(new Set(['Animals', 'Royalty', 'Code', 'Cities']));
  };

  const similarityTone =
    stats.cos > 0.75
      ? '#86EFAC'
      : stats.cos > 0.25
        ? '#67E8F9'
        : stats.cos > -0.25
          ? '#FDBA74'
          : '#F9A8D4';

  const similarityLabel =
    stats.cos > 0.75
      ? 'Very similar direction'
      : stats.cos > 0.25
        ? 'Moderately aligned'
        : stats.cos > -0.25
          ? 'Nearly orthogonal (unrelated)'
          : 'Opposite direction';

  return (
    <PlaygroundPanel
      title="2D Embedding Explorer (Draggable Vector Space)"
      description="See how words cluster into semantic neighborhoods. Drag any dot to move its vector in 2D space and watch the cosine angle θ, similarity score, and nearest neighbors update live."
      simulationNotice="Coordinates are illustrative 2D projections to build intuition. Real LLM embeddings span hundreds to thousands of dimensions and require dimensionality reduction (e.g., PCA/UMAP) to visualize."
      actions={
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#202330] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition hover:text-[#F4F4F5]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Clusters
        </button>
      }
    >
      <div className="space-y-4">
        {/* Cluster Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CLUSTER_COLORS) as ClusterName[]).map((cluster) => {
              const active = activeClusters.has(cluster);
              const color = CLUSTER_COLORS[cluster];
              return (
                <button
                  key={cluster}
                  type="button"
                  onClick={() => toggleCluster(cluster)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-white/20 bg-[#202330] text-[#F4F4F5]'
                      : 'border-white/[0.06] bg-[#101116] text-[#52525B]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? color : '#52525B' }}
                  />
                  {cluster}
                </button>
              );
            })}
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
            <Move className="h-3 w-3 text-[#A78BFA]" />
            Drag any dot or click to compare A vs B
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Interactive SVG Coordinate Space */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#101116] p-3 lg:col-span-7">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
              className="w-full max-w-[460px] select-none touch-none"
              onPointerMove={(e) => {
                if (!draggingId) return;
                e.preventDefault();
                updatePointerPos(e.clientX, e.clientY, draggingId);
              }}
              onPointerUp={() => setDraggingId(null)}
              onPointerLeave={() => setDraggingId(null)}
              role="img"
              aria-label="Interactive 2D embedding scatter plot"
            >
              {/* Unit circle guide */}
              <circle
                cx={HALF}
                cy={HALF}
                r={SCALE * 0.85}
                fill="none"
                stroke="rgba(255,255,255,0.045)"
                strokeDasharray="4 4"
              />
              {/* Axes */}
              <line
                x1={PAD}
                y1={HALF}
                x2={VIEW_SIZE - PAD}
                y2={HALF}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
              <line
                x1={HALF}
                y1={PAD}
                x2={HALF}
                y2={VIEW_SIZE - PAD}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />

              {/* Axis labels */}
              <text x={VIEW_SIZE - PAD + 4} y={HALF + 4} fill="#71717A" fontSize="10" fontFamily="monospace">
                +x
              </text>
              <text x={HALF - 6} y={PAD - 8} fill="#71717A" fontSize="10" fontFamily="monospace">
                +y
              </text>

              {/* Soft Cluster Halos */}
              {(Object.keys(CLUSTER_COLORS) as ClusterName[])
                .filter((c) => activeClusters.has(c))
                .map((cluster) => {
                  const pts = visibleWords.filter((w) => w.cluster === cluster);
                  if (pts.length === 0) return null;
                  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
                  const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
                  return (
                    <circle
                      key={`halo-${cluster}`}
                      cx={toSvgX(cx)}
                      cy={toSvgY(cy)}
                      r={54}
                      fill={CLUSTER_COLORS[cluster]}
                      fillOpacity={0.05}
                    />
                  );
                })}

              {/* Angle arc between A and B */}
              <path
                d={describeArc(wordA, wordB, 42)}
                fill="none"
                stroke={similarityTone}
                strokeWidth="2"
                strokeOpacity="0.85"
              />

              {/* Vector Rays from Origin */}
              <line
                x1={HALF}
                y1={HALF}
                x2={toSvgX(wordA.x)}
                y2={toSvgY(wordA.y)}
                stroke={wordA.color}
                strokeWidth="2"
                strokeOpacity="0.8"
                strokeDasharray="4 2"
              />
              <line
                x1={HALF}
                y1={HALF}
                x2={toSvgX(wordB.x)}
                y2={toSvgY(wordB.y)}
                stroke={wordB.color}
                strokeWidth="2"
                strokeOpacity="0.8"
                strokeDasharray="4 2"
              />

              {/* Origin Dot */}
              <circle cx={HALF} cy={HALF} r="3.5" fill="#71717A" />
              <text x={HALF + 6} y={HALF + 12} fill="#71717A" fontSize="9" fontFamily="monospace">
                (0,0)
              </text>

              {/* Draggable Word Nodes */}
              {visibleWords.map((pt) => {
                const isA = pt.id === wordA.id;
                const isB = pt.id === wordB.id;
                const isSelected = isA || isB;
                const sx = toSvgX(pt.x);
                const sy = toSvgY(pt.y);

                return (
                  <g
                    key={pt.id}
                    transform={`translate(${sx}, ${sy})`}
                    style={{ cursor: draggingId === pt.id ? 'grabbing' : 'grab' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as Element).setPointerCapture(e.pointerId);
                      setDraggingId(pt.id);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectWord(pt.id);
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="13"
                        fill={pt.color}
                        fillOpacity="0.18"
                        stroke={pt.color}
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      r={isSelected ? 6.5 : 5}
                      fill={pt.color}
                      stroke="#101116"
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y={-11}
                      textAnchor="middle"
                      fill={isSelected ? '#F4F4F5' : '#D4D4D8'}
                      fontSize={isSelected ? '11' : '10'}
                      fontWeight={isSelected ? '600' : '400'}
                    >
                      {pt.word}
                      {isA ? ' (A)' : isB ? ' (B)' : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Comparison Panel */}
          <div className="space-y-4 lg:col-span-5">
            {/* Selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] text-[#A1A1AA]">Vector A</label>
                <select
                  value={wordAId}
                  onChange={(e) => setWordAId(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#101116] px-3 py-2 text-xs text-[#F4F4F5] outline-none focus:border-[#A78BFA]/50"
                >
                  {words.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.word} ({w.cluster})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#A1A1AA]">Vector B</label>
                <select
                  value={wordBId}
                  onChange={(e) => setWordBId(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#101116] px-3 py-2 text-xs text-[#F4F4F5] outline-none focus:border-[#67E8F9]/50"
                >
                  {words.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.word} ({w.cluster})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Cosine Metrics */}
            <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F4F4F5]">
                  Live Cosine Comparison
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: `${similarityTone}20`, color: similarityTone }}
                >
                  {similarityLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-[#181A23] p-3">
                  <div className="text-[10px] text-[#71717A]">cos(θ)</div>
                  <div className="font-mono text-xl font-semibold" style={{ color: similarityTone }}>
                    {stats.cos.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#181A23] p-3">
                  <div className="text-[10px] text-[#71717A]">Angle θ</div>
                  <div className="font-mono text-xl font-semibold text-[#F4F4F5]">
                    {stats.angleDeg.toFixed(1)}°
                  </div>
                </div>
                <div className="rounded-lg bg-[#181A23] p-2.5">
                  <div className="text-[10px] text-[#71717A]">Dot Product</div>
                  <div className="font-mono text-sm text-[#D4D4D8]">{stats.dot.toFixed(3)}</div>
                </div>
                <div className="rounded-lg bg-[#181A23] p-2.5">
                  <div className="text-[10px] text-[#71717A]">Distance</div>
                  <div className="font-mono text-sm text-[#D4D4D8]">{stats.dist.toFixed(3)}</div>
                </div>
              </div>

              <div className="mt-3 space-y-1 font-mono text-[10.5px] text-[#A1A1AA]">
                <div>
                  <span style={{ color: wordA.color }}>A ({wordA.word})</span> = [{wordA.x.toFixed(2)},{' '}
                  {wordA.y.toFixed(2)}]
                </div>
                <div>
                  <span style={{ color: wordB.color }}>B ({wordB.word})</span> = [{wordB.x.toFixed(2)},{' '}
                  {wordB.y.toFixed(2)}]
                </div>
              </div>
            </div>

            {/* Nearest Neighbors of A */}
            <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
              <div className="mb-2.5 text-xs font-semibold text-[#F4F4F5]">
                Nearest Neighbors to &ldquo;{wordA.word}&rdquo;
              </div>
              <div className="space-y-2">
                {nearestToA.map(({ word, cos }) => (
                  <button
                    key={word.id}
                    type="button"
                    onClick={() => setWordBId(word.id)}
                    className="flex w-full items-center justify-between rounded-lg bg-[#181A23] px-3 py-2 text-xs transition hover:bg-[#202330]"
                  >
                    <span className="flex items-center gap-2 text-[#D4D4D8]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: word.color }}
                      />
                      {word.word}
                    </span>
                    <span className="font-mono text-[#F4F4F5]">{cos.toFixed(3)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PlaygroundPanel>
  );
}
