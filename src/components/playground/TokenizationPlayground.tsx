import { useMemo, useState } from 'react';
import { PlaygroundPanel } from '@/components/common/PlaygroundPanel';

const TOKEN_COLORS = [
  'bg-[#A78BFA]/20 border-[#A78BFA]/45 text-[#E9D5FF]',
  'bg-[#67E8F9]/20 border-[#67E8F9]/45 text-[#CFFAFE]',
  'bg-[#86EFAC]/20 border-[#86EFAC]/45 text-[#DCFCE7]',
  'bg-[#FDBA74]/20 border-[#FDBA74]/45 text-[#FFEDD5]',
  'bg-[#F9A8D4]/20 border-[#F9A8D4]/45 text-[#FCE7F3]',
  'bg-[#93C5FD]/20 border-[#93C5FD]/45 text-[#DBEAFE]',
];

function deterministicId(token: string): number {
  let hash = 5381;
  for (let i = 0; i < token.length; i++) {
    hash = (hash * 33) ^ token.charCodeAt(i);
  }
  return (Math.abs(hash) % 48000) + 100;
}

/**
 * Simple illustrative subword splitter for educational demonstration only.
 * Splits whitespace, punctuation, and breaks long words into reusable suffix/prefix chunks.
 */
function illustrativeTokenize(input: string): Array<{ text: string; id: number }> {
  if (!input) return [];
  const rawParts = input.match(/\s?\w+|[^\s\w]+|\s+/g) ?? [];
  const tokens: string[] = [];

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) {
      tokens.push(part);
      continue;
    }
    const leadingSpace = part.startsWith(' ') ? ' ' : '';

    // Illustrative subword splits for common suffixes / long words
    const suffixMatch = trimmed.match(/^(.{4,}?)(ing|tion|ment|able|ness|ized|izer|ers|ed|ly)$/i);
    if (suffixMatch && trimmed.length >= 8) {
      tokens.push(leadingSpace + suffixMatch[1]);
      tokens.push(suffixMatch[2]);
    } else if (trimmed.length > 9) {
      tokens.push(leadingSpace + trimmed.slice(0, 5));
      tokens.push(trimmed.slice(5, 9));
      tokens.push(trimmed.slice(9));
    } else {
      tokens.push(part);
    }
  }

  return tokens.map((text) => ({
    text,
    id: deterministicId(text),
  }));
}

const PRESETS = [
  'Understanding Large Language Models is surprisingly intuitive!',
  'Transformers process unbelievably complex tokenization pipelines.',
  'The capital of India is New Delhi.',
];

export function TokenizationPlayground() {
  const [text, setText] = useState(PRESETS[0]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const tokens = useMemo(() => illustrativeTokenize(text), [text]);
  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <PlaygroundPanel
      title="Tokenization Visualizer"
      description="Type any sentence to see how text gets broken into subword chunks and mapped to integer Token IDs before entering an embedding layer."
      simulationNotice="This playground uses a deterministic illustrative rule-based splitter and synthetic IDs. Real tokenizers (like BPE/tiktoken or SentencePiece) use trained merge tables and will produce different boundaries and IDs."
    >
      <div className="space-y-5">
        {/* Preset buttons */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setText(sample)}
              className="rounded-lg border border-white/[0.08] bg-[#202330] px-3 py-1.5 text-xs text-[#A1A1AA] transition hover:border-[#67E8F9]/40 hover:text-[#F4F4F5]"
            >
              Sample {idx + 1}
            </button>
          ))}
        </div>

        {/* Input */}
        <div>
          <label htmlFor="tok-input" className="mb-1.5 block text-xs font-medium text-[#A1A1AA]">
            Input Text
          </label>
          <textarea
            id="tok-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Enter a sentence to tokenize..."
            className="w-full rounded-xl border border-white/[0.1] bg-[#101116] p-3.5 text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none transition focus:border-[#67E8F9]/50"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/[0.07] bg-[#101116]/70 p-3 text-center">
            <div className="font-mono text-xl font-semibold text-[#67E8F9]">{tokens.length}</div>
            <div className="text-[11px] text-[#A1A1AA]">Tokens</div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#101116]/70 p-3 text-center">
            <div className="font-mono text-xl font-semibold text-[#F4F4F5]">{wordCount}</div>
            <div className="text-[11px] text-[#A1A1AA]">Words</div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#101116]/70 p-3 text-center">
            <div className="font-mono text-xl font-semibold text-[#F4F4F5]">{charCount}</div>
            <div className="text-[11px] text-[#A1A1AA]">Characters</div>
          </div>
        </div>

        {/* Colored Tokens Output */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#A1A1AA]">
            Illustrative Token Breakdown (spaces shown as <span className="font-mono">·</span>)
          </div>
          <div className="flex min-h-[72px] flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#101116] p-4">
            {tokens.length === 0 ? (
              <span className="text-xs text-[#71717A]">Type something above to see tokens.</span>
            ) : (
              tokens.map((tok, idx) => (
                <span
                  key={`${tok.text}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`cursor-default rounded-md border px-2 py-1 font-mono text-xs transition ${
                    TOKEN_COLORS[idx % TOKEN_COLORS.length]
                  } ${hoveredIdx === idx ? 'scale-105 ring-2 ring-white/40' : ''}`}
                >
                  {tok.text.replace(/ /g, '·')}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Token IDs array */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-[#A1A1AA]">
            Assigned Token IDs (Illustrative)
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-[#101116] p-4 font-mono text-xs">
            {tokens.map((tok, idx) => (
              <span
                key={`id-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`rounded-md border px-2 py-1 transition ${
                  hoveredIdx === idx
                    ? 'border-[#67E8F9] bg-[#67E8F9]/20 text-[#F4F4F5]'
                    : 'border-white/[0.08] bg-[#181A23] text-[#A1A1AA]'
                }`}
              >
                {tok.id}
              </span>
            ))}
          </div>
        </div>
      </div>
    </PlaygroundPanel>
  );
}
