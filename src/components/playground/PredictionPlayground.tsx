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

const CANDIDATES = [
  { token: 'Delhi', logit: 5.8, color: '#86EFAC' },
  { token: 'Mumbai', logit: 3.6, color: '#67E8F9' },
  { token: 'London', logit: 1.9, color: '#A78BFA' },
  { token: 'India', logit: 1.2, color: '#FDBA74' },
];

function computeSoftmax(temp: number) {
  const safeT = Math.max(0.15, temp);
  const scaled = CANDIDATES.map((c) => c.logit / safeT);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxVal));
  const total = exps.reduce((a, b) => a + b, 0);

  return CANDIDATES.map((c, idx) => ({
    ...c,
    probability: (exps[idx] / total) * 100,
  }));
}

export function PredictionPlayground() {
  const [temperature, setTemperature] = useState(1.0);
  const distribution = useMemo(() => computeSoftmax(temperature), [temperature]);

  const modeLabel =
    temperature <= 0.35
      ? 'Very deterministic (nearly greedy)'
      : temperature <= 0.85
        ? 'Focused & balanced'
        : temperature <= 1.35
          ? 'Natural variety'
          : 'High creativity / flatter odds';

  return (
    <PlaygroundPanel
      title="Next Token Prediction & Temperature"
      description='Drag the temperature slider to see how dividing raw logits before softmax reshapes the next-token probability distribution for "The capital of India is ...".'
      simulationNotice="All candidate tokens, logits, and resulting percentages are simulated examples demonstrating the softmax + temperature math — not live model predictions."
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[#71717A]">Prompt Prefix</div>
          <div className="mt-1 text-base font-medium text-[#F4F4F5]">
            &ldquo;The capital of India is{' '}
            <span className="inline-block rounded bg-[#86EFAC]/15 px-2 py-0.5 font-mono text-sm text-[#86EFAC]">
              {distribution[0].token} ?
            </span>
            &rdquo;
          </div>
        </div>

        {/* Temperature slider */}
        <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="temp-slider" className="text-xs font-medium text-[#F4F4F5]">
              Temperature (τ)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#A1A1AA]">{modeLabel}</span>
              <span className="rounded-md bg-[#A78BFA]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#A78BFA]">
                {temperature.toFixed(2)}
              </span>
            </div>
          </div>
          <input
            id="temp-slider"
            type="range"
            min={0.15}
            max={2.2}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="ae-slider w-full"
          />
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#71717A]">
            <span>0.15 (Sharp)</span>
            <span>1.00 (Default)</span>
            <span>2.20 (Flat)</span>
          </div>
        </div>

        {/* Recharts visualization */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 rounded-xl border border-white/[0.08] bg-[#101116] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
              >
                <XAxis type="number" domain={[0, 100]} unit="%" stroke="#71717A" fontSize={11} />
                <YAxis type="category" dataKey="token" stroke="#F4F4F5" fontSize={12} width={65} />
                <Tooltip
                  formatter={(value) => [`${Number(value ?? 0).toFixed(1)}%`, 'Probability']}
                  contentStyle={{
                    backgroundColor: '#181A23',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    color: '#F4F4F5',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="probability" radius={[0, 6, 6, 0]} isAnimationActive animationDuration={250}>
                  {distribution.map((entry) => (
                    <Cell key={entry.token} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#101116] p-4">
            <div className="mb-2 text-xs font-semibold text-[#F4F4F5]">
              Simulated Candidate Table
            </div>
            {distribution.map((item) => (
              <div
                key={item.token}
                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#181A23] px-3 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-[#F4F4F5]">{item.token}</span>
                  <span className="font-mono text-[10px] text-[#71717A]">
                    logit {item.logit.toFixed(1)}
                  </span>
                </div>
                <span className="font-mono font-semibold text-[#F4F4F5]">
                  {item.probability.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PlaygroundPanel>
  );
}
