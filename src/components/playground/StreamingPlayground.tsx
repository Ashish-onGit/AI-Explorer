import { useEffect, useState } from 'react';
import { Play, RotateCcw, Radio } from 'lucide-react';
import { PlaygroundPanel } from '@/components/common/PlaygroundPanel';
import { MarkdownRenderer } from '@/components/common/MarkdownRenderer';

const SSE_CHUNKS = [
  'Artificial',
  ' Intelligence',
  ' is',
  ' a field',
  ' of computer science.\n\n',
  'Modern **LLMs**',
  ' generate answers',
  ' *one token',
  ' at a time*,\n',
  'streaming each chunk',
  ' over **SSE**',
  ' so React can update',
  ' the UI immediately!',
];

export function StreamingPlayground() {
  const [chunkIndex, setChunkIndex] = useState(0);
  const [streaming, setStreaming] = useState(false);

  const isDone = chunkIndex >= SSE_CHUNKS.length;

  useEffect(() => {
    if (!streaming) return;
    if (isDone) {
      setStreaming(false);
      return;
    }
    const timer = setTimeout(() => {
      setChunkIndex((i) => Math.min(i + 1, SSE_CHUNKS.length));
    }, 360);
    return () => clearTimeout(timer);
  }, [streaming, chunkIndex, isDone]);

  const startStream = () => {
    setChunkIndex(0);
    setStreaming(true);
  };

  const resetStream = () => {
    setStreaming(false);
    setChunkIndex(0);
  };

  const assembledText = SSE_CHUNKS.slice(0, chunkIndex).join('');
  const visibleEvents = SSE_CHUNKS.slice(0, chunkIndex);

  return (
    <PlaygroundPanel
      title="Frontend Streaming Simulator (SSE → React)"
      description="Watch how Server-Sent Event chunks arrive sequentially from a backend and progressively update React state and rendered Markdown — independently of LLM internals."
      simulationNotice="Simulated local chunk emitter illustrating fetch ReadableStream + React state updates (no network request is made)."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startStream}
            disabled={streaming}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#67E8F9] px-3.5 py-2 text-xs font-semibold text-[#101116] transition hover:opacity-90 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {streaming ? 'Streaming...' : isDone ? 'Replay Stream' : 'Start Stream'}
          </button>
          <button
            type="button"
            onClick={resetStream}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#202330] px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Raw SSE Wire Log */}
        <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#101116] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#14161F] px-3.5 py-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#67E8F9]">
              <Radio className={`h-3.5 w-3.5 ${streaming ? 'animate-pulse text-[#86EFAC]' : ''}`} />
              SSE Wire Log (text/event-stream)
            </span>
            <span className="font-mono text-[10px] text-[#71717A]">
              {chunkIndex}/{SSE_CHUNKS.length} chunks
            </span>
          </div>
          <div className="h-60 overflow-y-auto p-3.5 font-mono text-[11px] leading-relaxed">
            {visibleEvents.length === 0 ? (
              <div className="text-[#71717A]">Click &ldquo;Start Stream&rdquo; to receive chunks...</div>
            ) : (
              visibleEvents.map((chunk, i) => (
                <div key={i} className="text-[#A1A1AA]">
                  <span className="text-[#71717A]">#{i + 1} </span>
                  <span className="text-[#A78BFA]">data: </span>
                  <span className="text-[#86EFAC]">
                    {JSON.stringify({ delta: chunk })}
                  </span>
                </div>
              ))
            )}
            {isDone && (
              <div className="mt-1 text-[#FDBA74]">
                data: [DONE]
              </div>
            )}
          </div>
        </div>

        {/* React Rendered Assistant Message */}
        <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#101116] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#14161F] px-3.5 py-2">
            <span className="text-[11px] font-medium text-[#F4F4F5]">
              React Rendered Message UI
            </span>
            <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
              {streaming ? 'updating' : isDone ? 'complete' : 'idle'}
            </span>
          </div>
          <div className="h-60 overflow-y-auto p-4">
            {assembledText ? (
              <div className="rounded-xl border border-white/[0.07] bg-[#181A23] p-4">
                <MarkdownRenderer content={assembledText} />
                {streaming && (
                  <span className="mt-1 inline-block h-3.5 w-1.5 animate-pulse bg-[#67E8F9]" />
                )}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#71717A]">
                Waiting for first chunk (TTFT)...
              </div>
            )}
          </div>
        </div>
      </div>
    </PlaygroundPanel>
  );
}
