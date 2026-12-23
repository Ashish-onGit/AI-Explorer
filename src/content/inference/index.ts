import { LearningTopic } from '@/types/learning';

export const inferenceTopics: LearningTopic[] = [
  {
    id: 'autoregressive-generation',
    moduleId: 'inference',
    title: 'Autoregressive Generation & Stopping',
    description:
      'See how an LLM builds an entire response one token at a time, appending each new choice back into the input context until a stop signal triggers.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Trace the autoregressive generation loop, understand prefill vs. decode phases, and list standard stopping conditions.',
    simpleExplanation:
      'Writing with an LLM works like playing a relay race with yourself. First the model reads your whole prompt in one burst (**prefill**). Then it picks **one token**, tapes it onto the end of the prompt, reads the updated ending, picks the next token, tapes it on, and repeats (**decode**). It stops when it emits a special "I am done" token (`EOS`), hits a stop string, or reaches the maximum length limit.',
    realWorldExample:
      'To generate `"Paris is the capital of France."`, the model does not create the whole sentence at once. It runs a loop: step 1 outputs `"Paris"`, step 2 sees `"... Paris"` and outputs `" is"`, step 3 outputs `" the"`, and so on.',
    technicalExplanation: `LLM inference runs in two computationally distinct phases:

1. **Prefill Phase**: Processes all prompt tokens in parallel (compute-bound, great GPU utilization). Produces the initial Key/Value cache and the very first output token.
2. **Decode Phase**: Generates one token per forward step, appending the sampled token ID to the context and repeating until one of three **stopping conditions** fires:
   - **End-of-Sequence (\`EOS\` / \`EOT\`) token** sampled by the model.
   - **Max tokens limit** (\`max_tokens\` or context window boundary).
   - **Custom stop sequence** matched in decoded output (e.g., \`"\\nUser:"\` or \`"\`\`\`"\`).

After each step, **detokenization** maps the selected integer ID back into UTF-8 text (handling partial multi-byte characters cleanly when streaming).`,
    levels: {
      beginner:
        'The AI produces one word piece at a time, adds it to what it already has, and keeps going until it decides it is finished or hits a length limit.',
      intermediate:
        'Inference splits into parallel prefill (reading the prompt) and sequential decode (generating one token per pass). Because decode depends on the previous token, it is inherently serial.',
      advanced:
        'Prefill is typically FLOP/compute-bound on modern accelerators, while small-batch decode is memory-bandwidth-bound because every generated token must load all model weights from HBM VRAM just to process a single new vector.',
    },
    pipeline: [
      { label: 'Prefill Prompt', detail: 'Process full prompt in parallel' },
      { label: 'Sample Next Token', detail: 'Logits → Softmax → Token ID' },
      { label: 'Append & Detokenize', detail: 'Add ID to sequence & emit text' },
      { label: 'Check Stop Rule', detail: 'EOS? max_tokens? stop_seq?' },
      { label: 'Loop or Finish', detail: 'Repeat decode until stopped' },
    ],
    lowLevelDesign:
      'while len(generated) < max_tokens:\n  logits = model.step(last_token, kv_cache)\n  next_id = sample(logits, temp, top_p)\n  if next_id == EOS_ID: break\n  generated.append(next_id)\n  yield detokenize(next_id)',
    prerequisites: ['decoding-strategies'],
    relatedTopics: ['kv-cache-and-performance', 'quantization-and-batching', 'streaming-sse-websockets'],
    architectureNodeId: 'autoregressive',
    playgroundTab: 'generation',
  },
  {
    id: 'kv-cache-and-performance',
    moduleId: 'inference',
    title: 'KV Cache & Inference Latency',
    description:
      'Discover the clever caching trick that prevents LLMs from recomputing attention over the entire conversation on every single output token.',
    difficulty: 'intermediate',
    estimatedMinutes: 11,
    objective:
      'Explain why naive autoregressive decoding wastes quadratic compute and how caching past Key and Value tensors makes decoding fast.',
    simpleExplanation:
      'Imagine writing a 10-page essay where, after writing every single word, you threw away all your notes and re-read all 10 pages from scratch just to write the next word. That would be exhausting! **KV Caching** simply saves the Key and Value "sticky notes" for every token you already read so each new token only has to compute *its own* notes and glance at the saved ones.',
    realWorldExample:
      'Generating 500 tokens with a 2,000-token prompt is dramatically faster with KV cache because step 500 only runs the Transformer on **1 new token** (attending to 2,499 cached K/V entries) instead of re-processing all 2,500 tokens.',
    technicalExplanation: `Because causal masking ensures earlier tokens can **never** attend to future tokens, the Key ($K_i$) and Value ($V_i$) vectors of any past token $i < t$ remain mathematically identical as new tokens are appended.

- **Without KV Cache**: Generating $N$ tokens requires roughly $O(N^2)$ attention/FFN work across repeated full-sequence forward passes.
- **With KV Cache**: Each decode step computes $Q_t, K_t, V_t$ only for the **new token**, appends $(K_t, V_t)$ into cache buffers, and attends $Q_t$ against $K_{1..t}, V_{1..t}$.

**Memory Trade-off**: KV cache grows linearly with \`batch_size × seq_len × num_layers × num_kv_heads × head_dim × 2 (K & V)\`. For long contexts, KV cache memory can exceed model weight memory! This motivates **PagedAttention**, **GQA**, and **FP8 KV quantization**.`,
    levels: {
      beginner:
        'KV caching remembers math done for earlier words so the AI only has to process the brand-new word on each step.',
      intermediate:
        'Causal masking guarantees past tokens never change when new tokens arrive. Saving their Key and Value tensors in GPU memory turns redundant full-prompt recomputation into a single-token step.',
      advanced:
        'Prefix caching reuses KV states across shared system prompts or multi-turn chat histories. PagedAttention (inspired by OS virtual memory) stores KV blocks non-contiguously to eliminate fragmentation and enable dynamic batching.',
    },
    pipeline: [
      { label: 'New Token t', detail: 'Only 1 token enters layers' },
      { label: 'Compute Qₜ, Kₜ, Vₜ', detail: 'Single-vector projections' },
      { label: 'Append to KV Cache', detail: 'K = [K_prev, Kₜ], V = [V_prev, Vₜ]' },
      { label: 'Attend Qₜ vs Cache', detail: 'Read-only access to past K, V' },
    ],
    lowLevelDesign:
      'Cache shape per layer: K_cache[B, H_kv, max_seq, d_head], V_cache[B, H_kv, max_seq, d_head]\nstep(x_t): k_t, v_t = proj(x_t); cache.append(k_t, v_t); return attn(q_t, cache.K, cache.V)',
    formula: {
      title: 'Approximate KV Cache Memory (Bytes)',
      latex: 'M_{KV} \\approx 2 \\times L \\times B \\times T \\times H_{KV} \\times d_h \\times b',
      symbols: [
        { symbol: '2', meaning: 'Two tensors stored per token: Keys (K) and Values (V)' },
        { symbol: 'L', meaning: 'Number of Transformer layers' },
        { symbol: 'B, T', meaning: 'Batch size and sequence length' },
        { symbol: 'H_{KV}, d_h', meaning: 'Number of KV heads and dimension per head' },
        { symbol: 'b', meaning: 'Bytes per number (e.g., 2 bytes for BF16/FP16)' },
      ],
    },
    prerequisites: ['autoregressive-generation', 'multi-head-and-masking'],
    relatedTopics: ['quantization-and-batching', 'multi-head-and-masking'],
    architectureNodeId: 'kv-cache',
  },
  {
    id: 'quantization-and-batching',
    moduleId: 'inference',
    title: 'Quantization & Continuous Batching',
    description:
      'Understand how serving engines fit huge models on fewer GPUs and serve hundreds of concurrent users smoothly.',
    difficulty: 'advanced',
    estimatedMinutes: 10,
    objective:
      'Describe how weight quantization cuts memory bandwidth and how continuous batching boosts GPU throughput.',
    simpleExplanation:
      'Two big tricks make AI affordable in production. **Quantization** rounds super-precise numbers (like `3.1415926`) into shorter compact numbers (like `3.14`) so the model takes 2×–4× less memory with minimal quality loss. **Continuous batching** acts like a busy roller coaster: instead of making everyone wait for the slowest rider to finish before anyone else boards, new prompts hop onto open GPU seats the instant someone else finishes.',
    realWorldExample:
      'A 70-billion-parameter model needs ~140 GB just for weights in 16-bit precision (`FP16/BF16`). Quantized to 4-bit (`INT4`), it shrinks to ~35–40 GB—fitting on a single high-memory workstation GPU!',
    technicalExplanation: `Production LLM serving engines optimize **memory footprint** and **GPU utilization**:

- **Quantization**: Maps continuous floating-point weights (FP16/BF16, 16 bits) into lower-bit representations (FP8, INT8, INT4) using scale factors and optional zero-points. Cuts VRAM **and** accelerates memory-bandwidth-bound decoding.
- **Static Batching**: Groups $B$ requests together, waits until the *longest* response finishes—wasting GPU cycles on idle finished slots.
- **Continuous (Iteration-Level) Batching**: Schedules new incoming requests at every single decode token step, swapping finished sequences out immediately.`,
    levels: {
      beginner:
        'Quantization shrinks model numbers so they use less memory. Batching lets one GPU answer many users simultaneously.',
      intermediate:
        '16-bit weights take 2 bytes per parameter; 8-bit takes 1 byte; 4-bit takes 0.5 bytes. Continuous batching prevents short requests from sitting idle waiting for long requests in the same batch.',
      advanced:
        'Weight-only quantization (e.g. GPTQ, AWQ) keeps activations in BF16 and dequantizes weights on-the-fly in registers during GEMV, yielding strong speedups on memory-bound decode. Speculative decoding pairs a tiny draft model with the full verifier model to accept multiple tokens per verification step.',
    },
    pipeline: [
      { label: 'Quantize Weights', detail: 'BF16 → FP8 / INT4 scales' },
      { label: 'Incoming Requests', detail: 'Different prompt/output lengths' },
      { label: 'Dynamic Scheduler', detail: 'Slot new reqs every iteration' },
      { label: 'High GPU Throughput', detail: 'Higher tokens/sec per GPU' },
    ],
    lowLevelDesign:
      'Affine Quantization: w_q = round(clip(w / scale + zero_point))\nDequantization: w ≈ (w_q - zero_point) * scale',
    prerequisites: ['kv-cache-and-performance'],
    relatedTopics: ['kv-cache-and-performance', 'autoregressive-generation'],
    architectureNodeId: 'deployment',
  },
];
