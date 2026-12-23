import { LearningTopic } from '@/types/learning';

export const transformerTopics: LearningTopic[] = [
  {
    id: 'transformer-overview',
    moduleId: 'transformers',
    title: 'Transformer & Decoder-Only Architecture',
    description:
      'Understand why the Transformer replaced sequential RNNs and how decoder-only stacks power modern generative LLMs.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Explain the parallel processing advantage of Transformers and distinguish encoder-only, encoder-decoder, and decoder-only designs.',
    simpleExplanation:
      'Older models (RNNs) read sentences through a keyhole—one word at a time—forgetting earlier clues as the paragraph grew long. The **Transformer** throws open the curtain so every token can look directly at relevant earlier tokens in parallel. Modern generative LLMs typically use the **decoder-only** half of the Transformer: a tall stack of nearly identical building blocks refining each token’s representation.',
    realWorldExample:
      'Reading a legal contract clause on page 10 that says "she shall indemnify him", a Transformer can connect "she" and "him" straight back to names defined on page 1 in a single attention step.',
    technicalExplanation: `The original 2017 *"Attention Is All You Need"* architecture had two halves: an **encoder** (for reading input) and a **decoder** (for generating output). Today, three variants exist:

| Architecture | Attention Mask | Best Suited For | Representative Family |
| :--- | :--- | :--- | :--- |
| **Encoder-Only** | Bidirectional (sees all tokens) | Classification, embeddings, NER | BERT, RoBERTa |
| **Encoder-Decoder** | Bi-dir encoder + causal decoder | Translation, summarization | T5, BART |
| **Decoder-Only** | Causal (sees past & self only) | Autoregressive text/code generation | GPT-style, Llama, Mistral, Claude-style |

A decoder-only LLM simply stacks $N$ identical **Transformer blocks**, each containing:
1. Normalization → Causal Multi-Head Self-Attention → Residual Add
2. Normalization → Position-wise Feed-Forward Network → Residual Add`,
    levels: {
      beginner:
        'A Transformer is a stack of smart layers that let every word inspect relevant earlier words simultaneously instead of reading slowly one by one.',
      intermediate:
        'Decoder-only Transformers apply causal masking so tokens only attend to themselves and prior tokens. Stacking many identical blocks lets early layers capture syntax and deeper layers build abstract reasoning.',
      advanced:
        'Replacing recurrence with self-attention unlocks massive GPU parallelism during pretraining because all $T$ positions compute simultaneously. The trade-off is $O(T^2 \\cdot d)$ attention compute/memory complexity for naive full attention, motivating techniques like FlashAttention and sliding-window or linear variants.',
    },
    pipeline: [
      { label: 'Input Tensor X₀', detail: 'Token + Position info' },
      { label: 'Block 1', detail: 'Attn + FFN + Residuals' },
      { label: 'Block 2 … N-1', detail: 'Progressively richer context' },
      { label: 'Block N', detail: 'Final contextual representations' },
      { label: 'Final Hidden State', detail: 'Sent to LM Head for logits' },
    ],
    lowLevelDesign:
      'class TransformerBlock:\n  x = x + MultiHeadAttn(Norm(x))\n  x = x + FFN(Norm(x))\n  return x',
    prerequisites: ['positional-information'],
    relatedTopics: ['self-attention-qkv', 'multi-head-and-masking', 'ffn-residuals-layernorm'],
    architectureNodeId: 'transformer-overview',
  },
  {
    id: 'self-attention-qkv',
    moduleId: 'transformers',
    title: 'Self-Attention: Query, Key & Value',
    description:
      'Master the single most important mechanism in modern AI: how tokens ask questions (Q), advertise relevance (K), and share information (V).',
    difficulty: 'intermediate',
    estimatedMinutes: 14,
    objective:
      'Trace scaled dot-product attention mathematically and intuitively using Query, Key, Value, attention scores, softmax, and weighted sums.',
    simpleExplanation:
      'Think of searching a library for an answer. You write down what you are looking for on a slip of paper (**Query**). Every book has a label on its spine (**Key**). You compare your slip against every spine to decide how relevant each book is (**Attention Scores** → **Softmax weights**). Finally, you read and blend together the actual pages inside the most relevant books (**Value**).',
    realWorldExample:
      'In `"The trophy did not fit in the suitcase because it was too big"`, when the token `"it"` creates its Query, it matches strongly against the Key of `"trophy"` and pulls `"trophy"`’s Value features into its own meaning.',
    technicalExplanation: `Given input hidden states $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$, three learned linear projection matrices produce:
- **Queries ($Q = X W_Q$)**: What information this token is looking for.
- **Keys ($K = X W_K$)**: What information this token contains/offers.
- **Values ($V = X W_V$)**: The actual content passed forward if attended to.

**Scaled Dot-Product Attention** runs four clean steps:
1. Compute raw compatibility scores: $S = Q K^\\top$ (shape $[T, T]$).
2. Scale by $\\frac{1}{\\sqrt{d_k}}$ so dot products stay well-behaved before softmax (otherwise large $d_k$ pushes softmax into near-zero gradients).
3. Apply causal mask (in decoder-only models) setting future positions to $-\\infty$, then run **softmax** row-wise so weights sum to 1.
4. Multiply the weight matrix by $V$ to produce a contextualized weighted average for each token.`,
    levels: {
      beginner:
        'Self-attention lets each word weigh which other words matter most right now, then blend their information together.',
      intermediate:
        'Every token is projected into three vectors: Query (what I need), Key (what I offer), and Value (my payload). Dot products between Q and K become softmax percentages used to mix V vectors.',
      advanced:
        'Dividing $QK^\\top$ by $\\sqrt{d_k}$ keeps unit variance assuming zero-mean, unit-variance components in $Q$ and $K$. Without scaling, variance grows as $d_k$, saturating softmax and starving backpropagation gradients.',
    },
    pipeline: [
      { label: 'Input X', detail: 'Token vectors [T, d]' },
      { label: 'Project Q, K, V', detail: 'Learned linear matrices' },
      { label: 'Q · Kᵀ / √dₖ', detail: 'Scaled compatibility scores' },
      { label: 'Mask + Softmax', detail: 'Probabilities summing to 1' },
      { label: 'Weights × V', detail: 'Contextualized output vectors' },
    ],
    lowLevelDesign:
      'Q = X @ W_Q; K = X @ W_K; V = X @ W_V\nscores = (Q @ K.T) / sqrt(d_k)\nscores = apply_causal_mask(scores)  // upper triangle = -inf\nweights = softmax(scores, dim=-1)\noutput = weights @ V',
    formula: {
      title: 'Scaled Dot-Product Attention',
      latex: '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V',
      symbols: [
        { symbol: 'Q, K, V', meaning: 'Query, Key, and Value matrices projected from input X' },
        { symbol: 'Q K^\\top', meaning: 'Pairwise dot-product similarity matrix between tokens' },
        { symbol: 'd_k', meaning: 'Dimension of each Query/Key vector (used for scaling)' },
        { symbol: '\\text{softmax}(\\cdot)', meaning: 'Converts scores per row into probabilities summing to 1' },
      ],
      explanation:
        'Each output token vector is a weighted combination of all permitted Value vectors, guided by Query-Key compatibility.',
    },
    codeExample: {
      title: 'Scaled Dot-Product Attention (Single Query Token)',
      language: 'python',
      code: `import math

def dot(u: list[float], v: list[float]) -> float:
    return sum(a * b for a, b in zip(u, v))

def softmax(xs: list[float]) -> list[float]:
    m = max(xs)
    exps = [math.exp(x - m) for x in xs]
    s = sum(exps)
    return [e / s for e in exps]

# Illustrative vectors for 3 tokens (d_k = 2)
q = [1.0, 0.2]
keys = [[0.9, 0.1], [0.1, 0.8], [0.5, 0.4]]
values = [[10.0, 0.0], [0.0, 10.0], [5.0, 5.0]]

scale = math.sqrt(len(q))
scores = [dot(q, k) / scale for k in keys]
weights = softmax(scores)
context = [sum(w * v[d] for w, v in zip(weights, values)) for d in range(2)]`,
      lineNotes: [
        { line: '6-10', note: 'Subtracting max(xs) keeps exp() numerically stable without changing softmax output.' },
        { line: '18', note: 'Divides raw dot product by sqrt(d_k) before softmax.' },
        { line: '20', note: 'Blends all Value vectors according to attention weights.' },
      ],
    },
    prerequisites: ['transformer-overview'],
    relatedTopics: ['multi-head-and-masking', 'ffn-residuals-layernorm'],
    architectureNodeId: 'self-attention',
    playgroundTab: 'attention',
  },
  {
    id: 'multi-head-and-masking',
    moduleId: 'transformers',
    title: 'Multi-Head Attention & Causal Masking',
    description:
      'Learn why Transformers run multiple attention heads in parallel and how causal masking stops models from cheating by peeking ahead.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Explain what separate attention heads specialize in and show why causal masks set future attention scores to -∞.',
    simpleExplanation:
      'Instead of asking one detective to solve a case alone, **Multi-Head Attention** assigns a whole team: one tracks grammar (who is the subject?), another tracks pronouns ("it" → "trophy"), another tracks punctuation or formatting. Meanwhile, **Causal Masking** acts like horse blinders: when predicting word #4, every detective is strictly forbidden from peeking at words #5, #6, or #7.',
    realWorldExample:
      'During training, the whole sentence `"The sky is blue"` is processed at once for speed. Without a causal mask, predicting `"is"` would trivially cheat by looking right at `"is"` in the input!',
    technicalExplanation: `**Multi-Head Attention (MHA)** splits $d_{\\text{model}}$ across $h$ smaller heads of dimension $d_k = d_{\\text{model}} / h$:
- Each head owns its own $(W_Q^{(i)}, W_K^{(i)}, W_V^{(i)})$ projections.
- All $h$ heads compute attention independently in parallel.
- Their outputs are concatenated back to dimension $d_{\\text{model}}$ and mixed with an output projection matrix $W_O$.

*Modern efficiency note:* Many recent LLMs use **Grouped-Query Attention (GQA)** or **Multi-Query Attention (MQA)**, where multiple Query heads share fewer Key/Value heads to drastically shrink KV-cache memory during inference.

**Causal Masking** adds an upper-triangular mask matrix $M$ containing $0$ on/below the diagonal and $-\\infty$ strictly above it. Since $e^{-\\infty} = 0$, softmax assigns **exact zero** attention weight to future tokens.`,
    levels: {
      beginner:
        'Multiple heads let the model notice different kinds of relationships at the same time. Causal masking blocks tokens from looking into the future.',
      intermediate:
        'Each head works in a smaller slice of the embedding dimension, learns distinct patterns, and gets concatenated back together. Setting upper-triangle scores to -∞ makes softmax output 0 for future positions.',
      advanced:
        'In GQA, $h_Q$ query heads share $h_{KV} < h_Q$ key/value heads, cutting KV cache size by $h_Q / h_{KV}$ with minimal quality drop—critical for serving long-context workloads.',
    },
    pipeline: [
      { label: 'Split into h Heads', detail: 'd_k = d_model / h each' },
      { label: 'Parallel QKᵀ/√dₖ', detail: 'Each head scores differently' },
      { label: 'Causal Mask (M)', detail: 'Set future entries to -∞' },
      { label: 'Softmax & ×V', detail: 'Zero weight on future tokens' },
      { label: 'Concat + Wₒ', detail: 'Merge back to d_model' },
    ],
    lowLevelDesign:
      'mask[i, j] = 0 if j <= i else -inf\nheads = [Attention(Q_i, K_i, V_i, mask) for i in range(h)]\nout = concat(heads, dim=-1) @ W_O',
    formula: {
      title: 'Multi-Head Attention',
      latex: '\\text{MHA}(Q, K, V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h) W^O',
      symbols: [
        { symbol: 'h', meaning: 'Number of parallel attention heads' },
        { symbol: '\\text{head}_i', meaning: 'Independent attention output for head i' },
        { symbol: 'W^O', meaning: 'Output projection matrix mixing information across heads' },
      ],
    },
    prerequisites: ['self-attention-qkv'],
    relatedTopics: ['self-attention-qkv', 'kv-cache-and-performance'],
    architectureNodeId: 'multi-head',
    playgroundTab: 'attention',
  },
  {
    id: 'ffn-residuals-layernorm',
    moduleId: 'transformers',
    title: 'FFN, Residual Connections & LayerNorm',
    description:
      'Explore the other half of every Transformer block—where tokens digest information individually and deep networks stay trainable.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Explain how Feed-Forward Networks complement self-attention, why residual highways prevent vanishing gradients, and how LayerNorm/RMSNorm stabilize activations.',
    simpleExplanation:
      'If self-attention is a **team meeting** where words trade clues with each other, the **Feed-Forward Network (FFN)** is quiet **desk work** where each word individually processes what it just learned. **Residual connections** are like express bypass lanes letting original information flow straight through unchanged, and **LayerNorm** keeps all the numbers nicely balanced so signals neither explode nor fade away across dozens of layers.',
    realWorldExample:
      'Imagine editing a photo non-destructively: each layer adds a small tweak on top of the original (`output = input + tweak`). Even with 80 stacked layers, gradients can zip directly back to the bottom without getting crushed.',
    technicalExplanation: `After self-attention mixes information **across sequence positions**, three components complete each Transformer block:

1. **Position-wise Feed-Forward Network (FFN)**: Applied identically to each token vector independently. Typically expands width (e.g., $d_{\\text{model}} \\to 4 d_{\\text{model}}$), applies a nonlinearity (GELU, or gated SwiGLU in many modern LLMs), and projects back to $d_{\\text{model}}$. FFN layers hold a huge fraction of a Transformer's parameters and are often viewed as acting like key-value factual/pattern memories.
2. **Residual (Skip) Connections**: $\\mathbf{x}_{l+1} = \\mathbf{x}_l + \\text{Sublayer}(\\mathbf{x}_l)$. Creates an unobstructed identity path for both forward signals and backward gradients.
3. **Normalization (LayerNorm / RMSNorm)**: Re-centers and/or re-scales hidden vectors per token to keep activation magnitudes stable. Most modern LLMs use **Pre-Norm** (normalize *before* attention and FFN) for smoother training stability.`,
    levels: {
      beginner:
        'After words talk to each other in attention, the FFN lets each word process those clues. Skip connections and normalization keep very deep models stable.',
      intermediate:
        'Every Transformer block alternates attention (across tokens) with an FFN (per token). Residual additions preserve information flow, and Pre-Norm LayerNorm/RMSNorm prevents unstable activation spikes.',
      advanced:
        'RMSNorm drops mean-centering from LayerNorm and normalizes purely by root-mean-square magnitude, reducing element-wise compute and memory reads while achieving comparable stability. Gated FFNs (SwiGLU) replace two linear matrices with three ($W_{\\text{gate}}, W_{\\text{up}}, W_{\\text{down}}$) using a slightly smaller hidden width to keep parameter count similar.',
    },
    pipeline: [
      { label: 'Pre-Norm', detail: 'LayerNorm / RMSNorm' },
      { label: 'Residual + Attn', detail: 'x = x + Attention(norm(x))' },
      { label: 'Pre-Norm', detail: 'Normalize again' },
      { label: 'Residual + FFN', detail: 'x = x + FFN(norm(x))' },
    ],
    lowLevelDesign:
      '// Pre-Norm Decoder Block\nh = x + Attention(RMSNorm(x))\nout = h + W_down(SiLU(W_gate(RMSNorm(h))) * W_up(RMSNorm(h)))',
    formula: {
      title: 'Layer Normalization',
      latex: '\\text{LayerNorm}(\\mathbf{x}) = \\gamma \\odot \\frac{\\mathbf{x} - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} + \\beta',
      symbols: [
        { symbol: '\\mu, \\sigma^2', meaning: 'Mean and variance across the token’s embedding dimensions' },
        { symbol: '\\gamma, \\beta', meaning: 'Learnable scale and shift vectors' },
        { symbol: '\\epsilon', meaning: 'Small constant (e.g. 1e-5) preventing division by zero' },
      ],
    },
    prerequisites: ['self-attention-qkv'],
    relatedTopics: ['transformer-overview', 'logits-softmax-probabilities'],
    architectureNodeId: 'ffn',
  },
];
