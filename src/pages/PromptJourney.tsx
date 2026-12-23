import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Wifi,
  WifiOff,
  AlertCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { MarkdownRenderer } from '@/components/common/MarkdownRenderer';
import { ProgressBar } from '@/components/common/ProgressBar';
import {
  GROQ_MODELS,
  buildSimulatedResponse,
  getSavedGroqKey,
  saveGroqKey,
  streamGroqCompletion,
} from '@/utils/groqClient';

interface JourneyStage {
  id: string;
  short: string;
  title: string;
  color: string;
  layer: string;
  summary: string;
  processes: string[];
  lessonTo: string;
  accuracyNote?: string;
}

const STAGES: JourneyStage[] = [
  {
    id: 'input',
    short: 'Prompt',
    title: '1. User Prompt & Input Handling',
    color: '#93C5FD',
    layer: 'Browser / React',
    summary:
      'Your browser captures the raw UTF-8 string from the input box, validates it is non-empty, updates React state optimistically, and prepares a network request.',
    processes: [
      'onChange / onSubmit event handler fires',
      'Trim & validate prompt length',
      'Create AbortController for cancellation',
      'Check local API mode (Live Groq vs Offline Sim)',
    ],
    lessonTo: '/learn/fundamentals?topic=prompt-to-response-journey',
  },
  {
    id: 'http-payload',
    short: 'API Payload',
    title: '2. HTTP Request & Prompt Construction',
    color: '#93C5FD',
    layer: 'API Layer',
    summary:
      'Because LLM inference is stateless, the app bundles system instructions, your user message, model name, temperature, and stream: true into one JSON POST body.',
    processes: [
      'Attach Authorization header (if live)',
      'Assemble typed roles: [system, user]',
      'Serialize chat template delimiters',
      'Send HTTP POST /v1/chat/completions',
    ],
    lessonTo: '/learn/full-stack-ai?topic=prompt-construction-and-api',
  },
  {
    id: 'tokenization',
    short: 'Tokenize',
    title: '3. Tokenization into Subword Chunks',
    color: '#67E8F9',
    layer: 'Tokenizer',
    summary:
      'The server-side tokenizer splits your text string into subword chunks and maps each chunk to a unique integer Token ID from the model vocabulary.',
    processes: [
      'Normalize & pre-tokenize whitespace/punctuation',
      'Apply trained subword merge rules (e.g., BPE)',
      'Look up integer Token IDs in vocabulary |V|',
      'Append special chat-template boundary tokens',
    ],
    lessonTo: '/learn/tokenization-embeddings?topic=tokenization-basics',
    accuracyNote:
      'Exact chunk boundaries and IDs shown below are illustrative; commercial APIs do not expose exact internal tokenizer IDs in chat responses.',
  },
  {
    id: 'embeddings',
    short: 'Embed',
    title: '4. Embeddings & Positional Encoding',
    color: '#67E8F9',
    layer: 'Input Layer',
    summary:
      'Each discrete Token ID indexes into a learned embedding matrix to fetch a dense floating-point vector. Position information (e.g., RoPE) is attached so word order is preserved.',
    processes: [
      'Row lookup E[token_id] in [|V|, d_model]',
      'Form 3D input tensor [batch=1, seq_len=T, d_model]',
      'Inject token position / relative rotation (RoPE)',
    ],
    lessonTo: '/learn/tokenization-embeddings?topic=embeddings-and-vectors',
    accuracyNote:
      'Vector values shown below are illustrative 4D previews; production models use hundreds to thousands of hidden dimensions.',
  },
  {
    id: 'transformer',
    short: 'Attention',
    title: '5. Transformer Self-Attention & FFN Blocks',
    color: '#F9A8D4',
    layer: 'GPU Inference (Prefill)',
    summary:
      'The tensor passes through N stacked decoder-only Transformer blocks. Each block mixes context across tokens via causal multi-head self-attention (Q, K, V), then refines each token via a Feed-Forward Network.',
    processes: [
      'Pre-Norm (LayerNorm / RMSNorm)',
      'Project Query, Key, Value vectors per head',
      'Compute masked softmax(QKᵀ / √d_k) × V',
      'Add residual skip connection + run FFN',
      'Save K & V tensors into KV Cache',
    ],
    lessonTo: '/learn/transformers?topic=self-attention-qkv',
  },
  {
    id: 'prediction',
    short: 'Logits',
    title: '6. LM Head, Logits & Softmax Sampling',
    color: '#86EFAC',
    layer: 'Output Head',
    summary:
      'The final hidden state projects to one raw score (logit) per vocabulary token. Softmax normalizes logits into probabilities, temperature scales sharpness, and a sampler picks one next token ID.',
    processes: [
      'Linear projection final_hidden → logits [|V|]',
      'Divide logits by temperature τ',
      'Apply numerically stable Softmax (Σp = 1)',
      'Filter tail via Top-K / Top-P and sample',
    ],
    lessonTo: '/learn/training-prediction?topic=logits-softmax-probabilities',
    accuracyNote:
      'Chat APIs return generated text deltas rather than hidden logits; bars below illustrate the real probability-normalization step conceptually.',
  },
  {
    id: 'decode',
    short: 'Generate',
    title: '7. Autoregressive Decode Loop',
    color: '#FDBA74',
    layer: 'Decode Engine',
    summary:
      'Each chosen token is appended back as input for the next forward pass—reusing cached Key/Value vectors—until the model emits <EOS> or reaches max_tokens.',
    processes: [
      'Sample token t and check stop rules (<EOS>)',
      'Append token t to active KV-cached sequence',
      'Detokenize token ID → UTF-8 text chunk',
      'Repeat serially for every output chunk',
    ],
    lessonTo: '/learn/inference?topic=autoregressive-generation',
  },
  {
    id: 'sse',
    short: 'SSE Stream',
    title: '8. Backend Response Streaming (SSE)',
    color: '#93C5FD',
    layer: 'Network Transport',
    summary:
      'Instead of waiting for the entire paragraph to finish, the server flushes each detokenized chunk immediately as a Server-Sent Event frame (data: {...}).',
    processes: [
      'Emit HTTP Content-Type: text/event-stream',
      'Frame each delta as data: {"delta":"..."}\\n\\n',
      'Buffer partial TCP frames safely with line parser',
      'Close stream when data: [DONE] arrives',
    ],
    lessonTo: '/learn/full-stack-ai?topic=streaming-sse-websockets',
  },
  {
    id: 'render',
    short: 'React UI',
    title: '9. React State & Final DOM Rendering',
    color: '#A78BFA',
    layer: 'Frontend UI',
    summary:
      'React appends incoming chunks into component state, parses Markdown safely into React elements (no raw HTML injection), highlights code, renders math, and paints minimal DOM diffs.',
    processes: [
      'Decode UTF-8 bytes via TextDecoder({ stream: true })',
      'Append delta to active message state',
      'Parse Markdown AST + GFM tables',
      'Commit smooth minimal DOM updates',
    ],
    lessonTo: '/learn/full-stack-ai?topic=react-streaming-rendering',
  },
];

const TOKEN_STYLES = [
  'bg-[#A78BFA]/20 border-[#A78BFA]/45 text-[#E9D5FF]',
  'bg-[#67E8F9]/20 border-[#67E8F9]/45 text-[#CFFAFE]',
  'bg-[#86EFAC]/20 border-[#86EFAC]/45 text-[#DCFCE7]',
  'bg-[#FDBA74]/20 border-[#FDBA74]/45 text-[#FFEDD5]',
  'bg-[#F9A8D4]/20 border-[#F9A8D4]/45 text-[#FCE7F3]',
];

function tokenizeForPreview(text: string): Array<{ text: string; id: number; vec: number[] }> {
  const parts = text.match(/\s?\w+|[^\s\w]+/g) ?? [];
  return parts.map((p, idx) => {
    let h = 5381;
    for (let i = 0; i < p.length; i++) h = (h * 33) ^ p.charCodeAt(i);
    const id = (Math.abs(h) % 45000) + 100;
    const vec = [
      ((id % 97) / 97),
      (((id * 7 + idx * 13) % 89) / 89),
      (((id * 3 + 29) % 83) / 83),
      (((id * 11 + 5) % 79) / 79),
    ];
    return { text: p, id, vec };
  });
}

function JourneyFlowStrip({
  activeStage,
  onSelectStage,
}: {
  activeStage: number;
  onSelectStage: (idx: number) => void;
}) {
  const rf = useReactFlow();

  useEffect(() => {
    const x = activeStage * 168 + 68;
    rf.setCenter(x, 40, { zoom: 0.92, duration: 420 });
  }, [activeStage, rf]);

  const nodes: Node[] = useMemo(
    () =>
      STAGES.map((stage, idx) => {
        const isActive = idx === activeStage;
        const isDone = idx < activeStage;
        return {
          id: stage.id,
          position: { x: idx * 168, y: 12 },
          data: {
            label: (
              <div className="flex flex-col items-center text-center">
                <span
                  className="mb-0.5 font-mono text-[9px] uppercase"
                  style={{ color: isActive ? '#101116' : stage.color }}
                >
                  Step {idx + 1}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'text-[#101116]' : 'text-[#F4F4F5]'
                  }`}
                >
                  {stage.short}
                </span>
              </div>
            ),
          },
          draggable: false,
          selectable: false,
          style: {
            width: 132,
            height: 56,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isActive ? stage.color : isDone ? '#1E242E' : '#181A23',
            border: isActive
              ? `2px solid ${stage.color}`
              : isDone
                ? `1px solid ${stage.color}70`
                : '1px solid rgba(255,255,255,0.1)',
            boxShadow: isActive ? `0 0 24px -4px ${stage.color}75` : 'none',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
          },
        };
      }),
    [activeStage],
  );

  const edges: Edge[] = useMemo(
    () =>
      STAGES.slice(0, -1).map((stage, idx) => {
        const nextStage = STAGES[idx + 1];
        const passed = idx < activeStage;
        return {
          id: `e-${stage.id}-${nextStage.id}`,
          source: stage.id,
          target: nextStage.id,
          animated: idx === activeStage - 1,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 12,
            height: 12,
            color: passed ? nextStage.color : 'rgba(255,255,255,0.2)',
          },
          style: {
            stroke: passed ? nextStage.color : 'rgba(255,255,255,0.18)',
            strokeWidth: passed ? 2.2 : 1.2,
          },
        };
      }),
    [activeStage],
  );

  return (
    <div className="h-[118px] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101116]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={(_, node) => {
          const i = STAGES.findIndex((s) => s.id === node.id);
          if (i >= 0) onSelectStage(i);
        }}
        nodesDraggable={false}
        nodesConnectable={false}
        zoomOnScroll={false}
        panOnScroll
        minZoom={0.5}
        maxZoom={1.3}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="rgba(255,255,255,0.05)" />
      </ReactFlow>
    </div>
  );
}

const DEFAULT_PROMPT = 'Explain how self-attention helps Transformers understand pronouns in one short paragraph.';

export default function PromptJourney() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [activePrompt, setActivePrompt] = useState(DEFAULT_PROMPT);
  const [stageIndex, setStageIndex] = useState(0);
  const [hasStarted, setHasStarted] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);

  // Groq key settings (stored locally by user, NEVER hardcoded in repo)
  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedGroqKey());
  const [showSettings, setShowSettings] = useState(false);
  const [selectedModel, setSelectedModel] = useState(GROQ_MODELS[0].id);

  // Execution results
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modeUsed, setModeUsed] = useState<'groq' | 'simulation'>('simulation');
  const [chunks, setChunks] = useState<string[]>(() => buildSimulatedResponse(DEFAULT_PROMPT).chunks);
  const [fullResponse, setFullResponse] = useState<string>(() => buildSimulatedResponse(DEFAULT_PROMPT).fullText);
  const [latency, setLatency] = useState<{ ttft: number; total: number } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const tokens = useMemo(() => tokenizeForPreview(activePrompt), [activePrompt]);
  const stage = STAGES[stageIndex];

  // Auto-play progression
  useEffect(() => {
    if (!autoPlay) return;
    if (stageIndex >= STAGES.length - 1) {
      setAutoPlay(false);
      return;
    }
    const timer = setTimeout(() => {
      setStageIndex((i) => Math.min(i + 1, STAGES.length - 1));
    }, 2600);
    return () => clearTimeout(timer);
  }, [autoPlay, stageIndex]);

  const handleSaveKey = () => {
    saveGroqKey(apiKeyInput);
    setShowSettings(false);
  };

  const handleTracePrompt = async () => {
    const cleaned = prompt.trim();
    if (!cleaned) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setActivePrompt(cleaned);
    setHasStarted(true);
    setStageIndex(0);
    setAutoPlay(false);
    setErrorMsg(null);
    setLatency(null);

    const key = apiKeyInput.trim();
    if (!key) {
      const sim = buildSimulatedResponse(cleaned);
      setChunks(sim.chunks);
      setFullResponse(sim.fullText);
      setModeUsed('simulation');
      return;
    }

    setIsLoading(true);
    setChunks([]);
    setFullResponse('');
    setModeUsed('groq');

    try {
      const result = await streamGroqCompletion({
        apiKey: key,
        model: selectedModel,
        prompt: cleaned,
        signal: controller.signal,
        onChunk: (delta, acc) => {
          setChunks((prev) => [...prev, delta]);
          setFullResponse(acc);
        },
      });
      setLatency({ ttft: result.ttftMs, total: result.totalMs });
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : 'Unable to reach Groq API.';
      setErrorMsg(`${msg} — falling back to offline simulation so you can still step through the journey.`);
      const sim = buildSimulatedResponse(cleaned);
      setChunks(sim.chunks);
      setFullResponse(sim.fullText);
      setModeUsed('simulation');
    } finally {
      setIsLoading(false);
    }
  };

  const firstChunkPreview = chunks.slice(0, Math.min(chunks.length, 6));
  const payloadJson = JSON.stringify(
    {
      model: selectedModel,
      stream: true,
      temperature: 0.6,
      messages: [
        { role: 'system', content: 'You are AI Explorer, a concise technical educator.' },
        { role: 'user', content: activePrompt },
      ],
    },
    null,
    2,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <PageHeader
        eyebrow="Guided Tour Mode"
        eyebrowColor="cyan"
        title="Live Prompt Journey"
        description="Enter any prompt and step through every internal stage—from React input to tokens, embeddings, attention, logits, real SSE chunks, and final UI rendering."
        actions={
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
              apiKeyInput.trim()
                ? 'border-[#86EFAC]/35 bg-[#86EFAC]/12 text-[#86EFAC]'
                : 'border-white/[0.12] bg-[#181A23] text-[#D4D4D8] hover:border-white/[0.22]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {apiKeyInput.trim() ? 'Groq Key Configured' : 'Connect Groq API Key'}
          </button>
        }
      />

      {/* Optional Groq API Key Panel (Client-side only, never bundled) */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-[#86EFAC]/25 bg-[#181A23] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F4F4F5]">
                  Live Groq Streaming Settings (Optional)
                </h2>
                <span className="text-[11px] text-[#A1A1AA]">
                  Stored only in your browser&apos;s LocalStorage — never hardcoded in source
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <div className="md:col-span-2">
                  <label htmlFor="groq-key" className="mb-1 block text-[11px] text-[#A1A1AA]">
                    Groq API Key
                  </label>
                  <input
                    id="groq-key"
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="gsk_..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101116] px-3.5 py-2 font-mono text-xs text-[#F4F4F5] placeholder-[#71717A] outline-none focus:border-[#86EFAC]/50"
                  />
                </div>
                <div>
                  <label htmlFor="groq-model" className="mb-1 block text-[11px] text-[#A1A1AA]">
                    Model
                  </label>
                  <select
                    id="groq-model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#101116] px-3 py-2 text-xs text-[#F4F4F5] outline-none focus:border-[#86EFAC]/50"
                  >
                    {GROQ_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-[#A1A1AA]">
                  Leave blank to stay in 100% offline simulation mode.
                </p>
                <div className="flex items-center gap-2">
                  {apiKeyInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setApiKeyInput('');
                        saveGroqKey('');
                      }}
                      className="rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F5]"
                    >
                      Clear Key
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveKey}
                    className="rounded-lg bg-[#86EFAC] px-4 py-1.5 text-xs font-semibold text-[#101116] hover:opacity-90"
                  >
                    Save in Browser
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt Input Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#181A23] p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="journey-prompt" className="text-xs font-semibold text-[#F4F4F5]">
            Enter a Prompt to Trace
          </label>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              modeUsed === 'groq' && apiKeyInput.trim()
                ? 'border-[#86EFAC]/30 bg-[#86EFAC]/10 text-[#86EFAC]'
                : 'border-[#FDBA74]/30 bg-[#FDBA74]/10 text-[#FDBA74]'
            }`}
          >
            {modeUsed === 'groq' && apiKeyInput.trim() ? (
              <>
                <Wifi className="h-3 w-3" /> Live Groq ({selectedModel})
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" /> Offline Simulation Mode
              </>
            )}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <textarea
            id="journey-prompt"
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask anything to watch it travel through the LLM pipeline..."
            className="flex-1 rounded-xl border border-white/[0.1] bg-[#101116] p-3 text-sm text-[#F4F4F5] placeholder-[#71717A] outline-none focus:border-[#67E8F9]/50"
          />
          <button
            type="button"
            onClick={handleTracePrompt}
            disabled={isLoading || !prompt.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#67E8F9] px-5 py-3 text-sm font-semibold text-[#101116] transition hover:opacity-90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {isLoading ? 'Streaming...' : 'Start Journey'}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#F9A8D4]/30 bg-[#F9A8D4]/10 px-3.5 py-2.5 text-xs text-[#F9A8D4]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {hasStarted && (
        <>
          {/* Synced React Flow Guided Strip */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
              <span>
                Click any node or use Next / Previous to pan the journey ({stageIndex + 1}/
                {STAGES.length})
              </span>
              {latency && (
                <span className="font-mono text-[11px] text-[#86EFAC]">
                  TTFT: {latency.ttft}ms · Total: {latency.total}ms · {chunks.length} chunks
                </span>
              )}
            </div>
            <ReactFlowProvider>
              <JourneyFlowStrip activeStage={stageIndex} onSelectStage={setStageIndex} />
            </ReactFlowProvider>
            <ProgressBar
              value={((stageIndex + 1) / STAGES.length) * 100}
              color="cyan"
              height="sm"
            />
          </div>

          {/* Step Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#181A23] px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stageIndex === 0}
                onClick={() => {
                  setAutoPlay(false);
                  setStageIndex((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#202330] px-3.5 py-2 text-xs font-medium text-[#F4F4F5] transition hover:bg-[#272B3A] disabled:opacity-35"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              <button
                type="button"
                disabled={stageIndex >= STAGES.length - 1}
                onClick={() => {
                  setAutoPlay(false);
                  setStageIndex((i) => Math.min(STAGES.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#101116] transition hover:opacity-90 disabled:opacity-35"
                style={{ backgroundColor: stage.color }}
              >
                Next Phase
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stageIndex >= STAGES.length - 1) setStageIndex(0);
                  setAutoPlay((a) => !a);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#202330] px-3 py-2 text-xs font-medium text-[#D4D4D8] hover:text-[#F4F4F5]"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5 text-[#FDBA74]" /> : <Play className="h-3.5 w-3.5 text-[#86EFAC]" />}
                {autoPlay ? 'Pause Tour' : 'Auto-Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStageIndex(0);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] px-2.5 py-2 text-xs text-[#A1A1AA] hover:text-[#F4F4F5]"
                title="Restart tour"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Active Stage Inspector Card */}
          <AnimatePresence mode="wait">
            <motion.section
              key={stage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-white/[0.09] bg-[#181A23] p-5 md:p-6"
              style={{ borderTopWidth: '3px', borderTopColor: stage.color }}
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#101116]"
                      style={{ backgroundColor: stage.color }}
                    >
                      {stage.layer}
                    </span>
                    <span className="font-mono text-xs text-[#71717A]">
                      Phase {stageIndex + 1} of {STAGES.length}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-[#F4F4F5]">{stage.title}</h2>
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#A1A1AA]">
                    {stage.summary}
                  </p>
                </div>

                <Link
                  to={stage.lessonTo}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#202330] px-3 py-2 text-xs font-medium text-[#F4F4F5] transition hover:border-white/[0.25]"
                >
                  <BookOpen className="h-3.5 w-3.5" style={{ color: stage.color }} />
                  Open Full Lesson
                </Link>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                {/* Processes Currently Running */}
                <div className="space-y-2.5 lg:col-span-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    <Cpu className="h-3.5 w-3.5" style={{ color: stage.color }} />
                    Processes Followed Right Now
                  </div>
                  <ul className="space-y-2">
                    {stage.processes.map((proc, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#101116]/75 px-3 py-2.5 text-xs text-[#D4D4D8]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: stage.color }}
                        />
                        <span className="leading-relaxed">{proc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Live Transformed Data Preview */}
                <div className="space-y-3 lg:col-span-8">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    <Sparkles className="h-3.5 w-3.5" style={{ color: stage.color }} />
                    Live Data at This Stage
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-[#101116] p-4">
                    {stage.id === 'input' && (
                      <div className="space-y-3">
                        <div className="rounded-lg border border-[#93C5FD]/25 bg-[#93C5FD]/[0.06] p-3 text-sm text-[#F4F4F5]">
                          &ldquo;{activePrompt}&rdquo;
                        </div>
                        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                          <div className="rounded-lg bg-[#181A23] p-2.5 text-center">
                            <div className="text-[#93C5FD]">{activePrompt.length}</div>
                            <div className="text-[10px] text-[#71717A]">chars</div>
                          </div>
                          <div className="rounded-lg bg-[#181A23] p-2.5 text-center">
                            <div className="text-[#93C5FD]">
                              {activePrompt.trim().split(/\s+/).length}
                            </div>
                            <div className="text-[10px] text-[#71717A]">words</div>
                          </div>
                          <div className="rounded-lg bg-[#181A23] p-2.5 text-center">
                            <div className="text-[#93C5FD]">UTF-8</div>
                            <div className="text-[10px] text-[#71717A]">encoding</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {stage.id === 'http-payload' && (
                      <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-[#93C5FD]">
                        {payloadJson}
                      </pre>
                    )}

                    {stage.id === 'tokenization' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {tokens.map((t, i) => (
                            <span
                              key={i}
                              className={`rounded-md border px-2 py-1 font-mono text-xs ${
                                TOKEN_STYLES[i % TOKEN_STYLES.length]
                              }`}
                            >
                              {t.text.replace(/ /g, '·')}
                              <span className="ml-1.5 text-[9.5px] opacity-70">{t.id}</span>
                            </span>
                          ))}
                        </div>
                        <div className="font-mono text-[11px] text-[#A1A1AA]">
                          Token count (illustrative):{' '}
                          <strong className="text-[#67E8F9]">{tokens.length}</strong> · IDs:[
                          {tokens.map((t) => t.id).join(', ')}]
                        </div>
                      </div>
                    )}

                    {stage.id === 'embeddings' && (
                      <div className="space-y-2.5">
                        <div className="font-mono text-xs text-[#67E8F9]">
                          Input Tensor Shape: [1, {tokens.length}, d_model]
                        </div>
                        <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                          {tokens.slice(0, 8).map((t, i) => (
                            <div
                              key={i}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#181A23] px-3 py-2 font-mono text-[11px]"
                            >
                              <span className="text-[#F4F4F5]">
                                pos={i} &ldquo;{t.text.trim()}&rdquo; (ID {t.id})
                              </span>
                              <span className="text-[#A78BFA]">
                                [{t.vec.map((v) => v.toFixed(2)).join(', ')}, …]
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {stage.id === 'transformer' && (
                      <div className="space-y-3">
                        <div className="text-xs text-[#D4D4D8]">
                          Causal attention mask allows token <strong>i</strong> to attend only to positions{' '}
                          <span className="font-mono text-[#F9A8D4]">0 … i</span> across all{' '}
                          <span className="font-mono text-[#F9A8D4]">{tokens.length}</span> prompt
                          tokens:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {tokens.slice(0, 10).map((t, i) => (
                            <span
                              key={i}
                              className="rounded-lg border border-[#F9A8D4]/30 bg-[#F9A8D4]/10 px-2.5 py-1.5 text-xs text-[#FCE7F3]"
                            >
                              <span className="font-mono text-[10px] text-[#F9A8D4]">t{i}</span>{' '}
                              {t.text.trim()}
                            </span>
                          ))}
                        </div>
                        <div className="rounded-lg bg-[#181A23] p-3 font-mono text-[11px] text-[#A1A1AA]">
                          h = x + MultiHeadAttn(RMSNorm(x))  →  out = h + FFN(RMSNorm(h))
                        </div>
                      </div>
                    )}

                    {stage.id === 'prediction' && (
                      <div className="space-y-3">
                        <div className="text-xs text-[#D4D4D8]">
                          First chunk chosen after Softmax sampling:
                        </div>
                        <div className="space-y-2">
                          {[
                            { tok: chunks[0]?.trim() || 'Answer', p: 68, c: '#86EFAC' },
                            { tok: 'Sure', p: 18, c: '#67E8F9' },
                            { tok: 'Here', p: 9, c: '#A78BFA' },
                            { tok: 'In', p: 5, c: '#FDBA74' },
                          ].map((row) => (
                            <div key={row.tok} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="font-mono text-[#F4F4F5]">
                                  &ldquo;{row.tok}&rdquo;
                                </span>
                                <span className="font-mono text-[#A1A1AA]">{row.p}%</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${row.p}%`, backgroundColor: row.c }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {stage.id === 'decode' && (
                      <div className="space-y-3">
                        <div className="text-xs text-[#D4D4D8]">
                          Generated <strong className="text-[#FDBA74]">{chunks.length}</strong>{' '}
                          {modeUsed === 'groq' ? 'live Groq' : 'simulated'} chunks sequentially:
                        </div>
                        <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
                          {chunks.map((ch, idx) => (
                            <span
                              key={idx}
                              className="rounded-md border border-[#FDBA74]/30 bg-[#FDBA74]/12 px-2 py-1 font-mono text-xs text-[#FFEDD5]"
                            >
                              {ch.replace(/\n/g, '↵')}
                            </span>
                          ))}
                          <span className="rounded-md border border-white/[0.15] bg-white/[0.05] px-2 py-1 font-mono text-xs text-[#A1A1AA]">
                            &lt;EOS&gt;
                          </span>
                        </div>
                      </div>
                    )}

                    {stage.id === 'sse' && (
                      <div className="max-h-56 space-y-1 overflow-y-auto font-mono text-[11px]">
                        {firstChunkPreview.map((ch, idx) => (
                          <div key={idx}>
                            <span className="text-[#A78BFA]">data: </span>
                            <span className="text-[#86EFAC]">
                              {JSON.stringify({ choices: [{ delta: { content: ch } }] })}
                            </span>
                          </div>
                        ))}
                        {chunks.length > 6 && (
                          <div className="text-[#71717A]">
                            … ({chunks.length - 6} more SSE frames)
                          </div>
                        )}
                        <div className="text-[#FDBA74]">data: [DONE]</div>
                      </div>
                    )}

                    {stage.id === 'render' && (
                      <div className="space-y-3">
                        <div className="text-[11px] font-medium uppercase tracking-wider text-[#A78BFA]">
                          Final React-Rendered Assistant Response (
                          {modeUsed === 'groq' ? 'Live Groq' : 'Offline Simulation'})
                        </div>
                        <div className="rounded-xl border border-white/[0.08] bg-[#181A23] p-4">
                          <MarkdownRenderer content={fullResponse || '*(Generating...)*'} />
                        </div>
                      </div>
                    )}
                  </div>

                  {stage.accuracyNote && (
                    <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
                      <strong className="text-[#FDBA74]">Accuracy note:</strong>{' '}
                      {stage.accuracyNote}
                    </p>
                  )}
                </div>
              </div>
            </motion.section>
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}
