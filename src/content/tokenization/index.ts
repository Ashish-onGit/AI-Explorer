import { LearningTopic } from '@/types/learning';

export const tokenizationTopics: LearningTopic[] = [
  {
    id: 'tokenization-basics',
    moduleId: 'tokenization-embeddings',
    title: 'Tokenization & Vocabulary',
    description:
      'Learn how raw text is split into subword units called tokens and mapped to integer IDs using a fixed vocabulary table.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Explain why LLMs operate on subword tokens instead of raw characters or whole words, and trace how text maps to token IDs and back.',
    simpleExplanation:
      'Think of tokenization like breaking a sentence into LEGO bricks. Whole words would require millions of unique bricks (including typos, slang, and every language). Single letters would make every sentence painfully long to build. Subword tokens are the sweet spot: common words like "the" are a single brick, while rare words like "unbelievable" snap together from reusable pieces like "un", "believ", and "able".',
    realWorldExample:
      'A phrase like `"AI Explorer"` might split into `["AI", " Explor", "er"]` and become integer IDs like `[15836, 4210, 263]` (illustrative IDs). Notice that leading spaces are frequently attached to the token so the model knows where words begin!',
    technicalExplanation: `Neural networks can only multiply matrices of numbers—they cannot process raw UTF-8 strings directly. A **tokenizer** bridges text and integers using two core components:

1. **Vocabulary ($V$)**: A fixed lookup dictionary mapping every known token string (or byte sequence) to a unique integer ID in $[0, |V| - 1]$.
2. **Segmentation Algorithm**: Deterministic rules (e.g., BPE, WordPiece, Unigram) that split arbitrary input text into vocabulary entries.

| Granularity | Vocabulary Size | Sequence Length | Out-of-Vocabulary Handling |
| :--- | :--- | :--- | :--- |
| **Character / Byte** | Very small (256 bytes) | Very long | Perfect |
| **Whole Word** | Huge (millions) | Short | Poor (fails on typos/new words) |
| **Subword (Modern LLMs)** | Balanced (32k–200k typical) | Moderate | Excellent (falls back to bytes/chars) |

Token count directly governs **context window capacity**, **API billing**, and **compute cost** (self-attention grows quadratically with token length in standard Transformers).`,
    levels: {
      beginner:
        'A tokenizer splits your sentence into small chunks (tokens) and replaces each chunk with a number from its dictionary so the AI can read it.',
      intermediate:
        'Modern LLMs use subword tokenizers balancing dictionary size and sequence length. Every token has a fixed integer ID in the vocabulary, and encoding/decoding are reversible operations.',
      advanced:
        'Byte-level BPE starts from the 256 raw byte values so unknown Unicode characters never produce an `<UNK>` token. However, tokenization introduces subtle quirks: arithmetic on multi-digit numbers, character-counting tasks, and non-English languages can exhibit higher token fertility (more tokens per word).',
    },
    pipeline: [
      { label: 'Raw Text', detail: 'UTF-8 string from user' },
      { label: 'Preprocessing', detail: 'Optional normalization & pre-tokenization' },
      { label: 'Segmentation', detail: 'Split into subword pieces' },
      { label: 'Vocab Lookup', detail: 'Map each piece to integer ID' },
      { label: 'Token IDs', detail: '1D integer tensor [t1, t2, ...]' },
    ],
    lowLevelDesign:
      'encode(text: string) → normalize(text) → preTokenize(regex) → mergeSubwords(vocab) → number[]\ndecode(ids: number[]) → ids.map(id => inverseVocab[id]).join("")',
    codeExample: {
      title: 'Minimal Vocabulary Lookup (Illustrative)',
      language: 'typescript',
      code: `const vocab: Record<string, number> = {
  "the": 1, "cat": 2, "un": 3, "believ": 4, "able": 5, " ": 0
};
const idToToken = Object.fromEntries(
  Object.entries(vocab).map(([tok, id]) => [id, tok])
);

function encode(tokens: string[]): number[] {
  return tokens.map((tok) => vocab[tok] ?? -1);
}

function decode(ids: number[]): string {
  return ids.map((id) => idToToken[id] ?? "<UNK>").join("");
}

console.log(encode(["un", "believ", "able"])); // [3, 4, 5]
console.log(decode([3, 4, 5])); // "unbelievable"`,
      lineNotes: [
        { line: '1-3', note: 'Real LLM vocabularies contain tens of thousands to ~200k entries.' },
        { line: '8-10', note: 'Encoding maps known tokens to their integer IDs.' },
        { line: '12-14', note: 'Decoding reverses the mapping to reconstruct readable text.' },
      ],
    },
    callout: {
      title: 'Illustrative vs. Exact Tokenizers',
      variant: 'warning',
      content:
        'Exact token boundaries and IDs depend entirely on the specific model tokenizer (e.g., tiktoken cl100k_base, SentencePiece, etc.). Different models produce different token counts for the exact same sentence.',
    },
    prerequisites: ['how-llms-work-overview'],
    relatedTopics: ['subword-algorithms', 'embeddings-and-vectors', 'prompt-to-response-journey'],
    architectureNodeId: 'tokenizer',
    playgroundTab: 'tokenization',
  },
  {
    id: 'subword-algorithms',
    moduleId: 'tokenization-embeddings',
    title: 'BPE, WordPiece & Unigram',
    description:
      'Compare the three classic subword tokenization algorithms that determine how words are split into vocabulary tokens.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Trace a Byte Pair Encoding (BPE) merge step by hand and contrast BPE with WordPiece and Unigram.',
    simpleExplanation:
      'Imagine you are inventing shorthand for a book. With **BPE**, you repeatedly find the two symbols appearing next to each other most often and glue them into a new symbol. With **WordPiece**, you glue pairs that are unusually likely to appear together compared to appearing separately. With **Unigram**, you start with a giant dictionary and keep deleting the least useful pieces until only the best set remains.',
    realWorldExample:
      'Given `"low lower lowest"`, the pair `"l"+"o"` appears 3 times and merges into `"lo"`. Next `"lo"+"w"` merges into `"low"`. After enough merges, common suffixes like `"er"` and `"est"` also become single reusable tokens.',
    technicalExplanation: `All three algorithms build a subword vocabulary from a training corpus, but differ in optimization objective:

- **Byte Pair Encoding (BPE)**: Greedy, bottom-up compression. Starts with characters (or UTF-8 bytes) and iteratively merges the most frequent adjacent pair $(a, b)$ into a new token $ab$ until reaching target vocabulary size $|V|$.
- **WordPiece**: Bottom-up like BPE, but selects the merge maximizing the likelihood of the training data (equivalently scoring pairs by $\\frac{\\text{freq}(a, b)}{\\text{freq}(a) \\cdot \\text{freq}(b)}$). Used in BERT-family models.
- **Unigram Language Model**: Top-down probabilistic pruning. Initializes a large candidate vocabulary, uses the Viterbi algorithm to find the most probable segmentation under a unigram model, and removes tokens whose removal minimally increases corpus loss.`,
    levels: {
      beginner:
        'BPE builds tokens by repeatedly merging the most frequent neighboring characters. WordPiece merges the most statistically helpful pairs. Unigram starts big and trims away rare pieces.',
      intermediate:
        'BPE records an ordered list of merge rules learned during tokenizer training. At inference time, the tokenizer replays those exact merges on new text (usually inside regex-defined word boundaries).',
      advanced:
        'BPE merges maximize raw co-occurrence frequency, whereas WordPiece approximates pointwise mutual information (PMI) to avoid blindly merging very common individual tokens. Unigram enables subword regularization (sampling alternate segmentations during training) for improved robustness.',
    },
    pipeline: [
      { label: 'Start: Bytes / Chars', detail: 'Split corpus into atomic symbols' },
      { label: 'Count Adjacent Pairs', detail: 'Tally every (a, b) frequency' },
      { label: 'Select Best Pair', detail: 'Highest frequency (BPE) or score' },
      { label: 'Merge & Add to Vocab', detail: 'Create token ab, record merge rule' },
      { label: 'Repeat until |V|', detail: 'Stop at target vocabulary size' },
    ],
    lowLevelDesign:
      'BPE Training Loop:\nwhile len(vocab) < target_size:\n  pair = argmax_{(a,b)} count(a, b)\n  vocab.add(a + b); merges.append(pair)\n  corpus = replace_all(corpus, pair, a + b)',
    formula: {
      title: 'WordPiece Pair Merge Score',
      latex: '\\text{score}(a, b) = \\frac{\\text{count}(ab)}{\\text{count}(a) \\times \\text{count}(b)}',
      symbols: [
        { symbol: '\\text{count}(ab)', meaning: 'How often token a is immediately followed by token b' },
        { symbol: '\\text{count}(a)', meaning: 'Total frequency of token a in the corpus' },
        { symbol: '\\text{count}(b)', meaning: 'Total frequency of token b in the corpus' },
      ],
      explanation:
        'WordPiece prefers pairs that appear together more frequently than chance would predict based on their individual frequencies.',
    },
    codeExample: {
      title: 'Tiny BPE Merge Step in Python',
      language: 'python',
      code: `from collections import Counter

def get_pair_counts(words: list[tuple[str, ...]]) -> Counter:
    counts = Counter()
    for word in words:
        for i in range(len(word) - 1):
            counts[(word[i], word[i + 1])] += 1
    return counts

def merge_pair(words: list[tuple[str, ...]], pair: tuple[str, str]):
    a, b = pair
    merged = []
    for word in words:
        i, new_word = 0, []
        while i < len(word):
            if i < len(word) - 1 and word[i] == a and word[i + 1] == b:
                new_word.append(a + b)
                i += 2
            else:
                new_word.append(word[i])
                i += 1
        merged.append(tuple(new_word))
    return merged`,
      lineNotes: [
        { line: '3-8', note: 'Counts all adjacent symbol pairs inside tokenized words.' },
        { line: '10-23', note: 'Replaces every non-overlapping occurrence of the winning pair.' },
      ],
    },
    prerequisites: ['tokenization-basics'],
    relatedTopics: ['tokenization-basics', 'embeddings-and-vectors'],
    architectureNodeId: 'bpe',
    playgroundTab: 'tokenization',
  },
  {
    id: 'embeddings-and-vectors',
    moduleId: 'tokenization-embeddings',
    title: 'Embeddings & Vector Space',
    description:
      'Discover how integer token IDs turn into rich floating-point vectors where similar meanings sit close together in geometric space.',
    difficulty: 'beginner',
    estimatedMinutes: 10,
    objective:
      'Explain why raw token IDs cannot be fed directly into neural math and how an embedding matrix assigns learnable coordinates to every token.',
    simpleExplanation:
      'Token IDs are like jersey numbers on athletes: player #42 is not "twice as good" as player #21, and #42 is not related to #43. To reason about meaning, the model gives every token a GPS coordinate with hundreds or thousands of dimensions—its **embedding**. Words with related meanings (like "cat" and "kitten") end up living in the same neighborhood of that space.',
    realWorldExample:
      'If you represent concepts along imaginary axes like *living*, *royal*, and *size*, "king" and "queen" share high *royal* values, while "apple" and "banana" share high *fruit* values. Real model dimensions are learned automatically and encode subtle blends rather than single labeled traits.',
    technicalExplanation: `An **embedding matrix** $E \\in \\mathbb{R}^{|V| \\times d_{\\text{model}}}$ is a giant lookup table of learnable parameters:
- **Rows ($|V|$)**: One row per vocabulary token.
- **Columns ($d_{\\text{model}}$)**: The embedding dimension (for example, 768 in smaller Transformers, or several thousand in larger LLMs).

Looking up token ID $i$ simply extracts row $E[i]$—a 1D vector of length $d_{\\text{model}}$. Mathematically, this is identical to multiplying a one-hot vector $e_i$ by $E$, though implemented as an $O(1)$ array index lookup rather than a sparse matrix multiply.

Similarity between two embedding vectors $\\mathbf{u}$ and $\\mathbf{v}$ is commonly measured with **cosine similarity**: values near $+1$ indicate similar direction (semantic closeness), $0$ means orthogonal (unrelated), and $-1$ means opposite.`,
    levels: {
      beginner:
        'An embedding turns each token ID into a list of numbers representing its meaning. Similar words get similar lists of numbers.',
      intermediate:
        'The embedding layer is a trainable matrix of shape [vocab_size, embedding_dim]. Each token ID indexes directly into one row. Training nudges vectors so useful semantic and syntactic relationships emerge geometrically.',
      advanced:
        'Static input embeddings represent token types identically regardless of context (e.g., "bank" in river bank vs. savings bank starts as the same vector). Contextualized meaning is built only after subsequent Transformer attention layers blend neighboring representations. Many architectures also tie input embedding weights with the output LM head to save parameters.',
    },
    pipeline: [
      { label: 'Token IDs', detail: 'Integers [101, 2054, ...]' },
      { label: 'Embedding Matrix E', detail: 'Shape [|V|, d_model]' },
      { label: 'Row Lookup', detail: 'Fetch vector E[token_id]' },
      { label: 'Vector Sequence', detail: 'Shape [seq_len, d_model]' },
    ],
    lowLevelDesign:
      'Input: int[seq_len]\nEmbedding Table: float32/bf16[|V|, d_model]\nOutput Tensor: X = E[ids]  // shape [seq_len, d_model]',
    formula: {
      title: 'Cosine Similarity Between Two Embedding Vectors',
      latex: '\\cos(\\theta) = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\| \\, \\|\\mathbf{v}\\|}',
      symbols: [
        { symbol: '\\mathbf{u}, \\mathbf{v}', meaning: 'Two embedding vectors of the same dimension d' },
        { symbol: '\\mathbf{u} \\cdot \\mathbf{v}', meaning: 'Dot product (sum of element-wise products)' },
        { symbol: '\\|\\mathbf{u}\\|', meaning: 'Euclidean length (L2 norm) of vector u' },
      ],
      explanation:
        'Cosine similarity compares the angle between vectors rather than their raw length, returning a value between -1 and 1.',
    },
    codeExample: {
      title: 'Token Embedding Lookup & Cosine Similarity',
      language: 'python',
      code: `import math

# Illustrative 4-D embedding table (real models use hundreds to thousands of dims)
E = {
    10: [0.91, 0.22, 0.85, 0.12],  # "cat"
    11: [0.89, 0.25, 0.81, 0.18],  # "kitten"
    42: [0.10, 0.92, 0.15, 0.88],  # "server"
}

def cosine_similarity(u: list[float], v: list[float]) -> float:
    dot = sum(a * b for a, b in zip(u, v))
    norm_u = math.sqrt(sum(a * a for a in u))
    norm_v = math.sqrt(sum(b * b for b in v))
    return dot / (norm_u * norm_v)

print(round(cosine_similarity(E[10], E[11]), 3))  # ~0.996 (very similar)
print(round(cosine_similarity(E[10], E[42]), 3))  # ~0.35 (less similar)`,
      lineNotes: [
        { line: '4-8', note: 'Tiny illustrative 4D vectors; actual learned vectors are high-dimensional and uninterpretable per single axis.' },
        { line: '10-14', note: 'Computes normalized dot product to measure directional similarity.' },
      ],
    },
    prerequisites: ['tokenization-basics'],
    relatedTopics: ['positional-information', 'vector-search-and-chunking', 'self-attention-qkv'],
    architectureNodeId: 'embedding-matrix',
    playgroundTab: 'embeddings',
  },
  {
    id: 'positional-information',
    moduleId: 'tokenization-embeddings',
    title: 'Positional Information & Input Tensors',
    description:
      'See how Transformers know word order—even though self-attention processes all tokens in parallel.',
    difficulty: 'intermediate',
    estimatedMinutes: 8,
    objective:
      'Explain why attention alone is order-blind and compare learned positional embeddings, sinusoidal encodings, and Rotary Positional Embeddings (RoPE).',
    simpleExplanation:
      '"Dog bites man" and "Man bites dog" contain the exact same words—only their order changes who went to the hospital! Because Transformers look at every token simultaneously rather than reading strictly left-to-right, we have to stamp each token vector with a positional signature so the model knows who came first, second, and third.',
    realWorldExample:
      'Think of shipping identical puzzle pieces in a box. If you write a coordinate number on the back of each piece—and better yet, encode the *distance* between pieces—the solver immediately understands their spatial layout.',
    technicalExplanation: `Self-attention is **permutation-equivariant**: shuffling the input tokens simply shuffles the output vectors unless position is explicitly injected. Common techniques include:

1. **Learned Positional Embeddings** (early GPT models): A second table $P \\in \\mathbb{R}^{L_{\\max} \\times d_{\\text{model}}}$ added element-wise to token embeddings: $X_0 = E[\\text{ids}] + P[0..T-1]$.
2. **Sinusoidal Positional Encoding** (original 2017 Transformer): Deterministic sine/cosine waves at geometric frequencies.
3. **RoPE (Rotary Positional Embeddings)** (widely used in modern open-weight LLMs): Rotates Query and Key vectors in 2D subspaces by an angle proportional to token position, naturally encoding **relative** distance inside the dot product.`,
    levels: {
      beginner:
        'Without position stamps, a Transformer sees a bag of words with no order. Positional encodings attach each token’s place in the sentence to its vector.',
      intermediate:
        'Early Transformers added a positional vector directly to each token embedding to form the input tensor of shape [batch, seq_len, d_model]. Modern LLMs frequently use RoPE to encode relative token distance directly inside attention.',
      advanced:
        'Additive absolute encodings struggle to extrapolate beyond the maximum training length $L_{\\max}$. RoPE applies an orthogonal rotation matrix $R_{\\Theta, m}^d$ to $q_m$ and $k_n$ so $q_m^\\top k_n$ depends purely on relative offset $(m - n)$ while preserving vector norms.',
    },
    pipeline: [
      { label: 'Token Embeddings', detail: 'Shape [B, T, d]' },
      { label: 'Position Signal', detail: 'Learned, sinusoidal, or RoPE' },
      { label: 'Input Tensor X₀', detail: 'Ready for Transformer Block 1' },
    ],
    lowLevelDesign:
      'Additive approach:\nX_0 = TokenEmbed[ids] + PosEmbed[positions]  // [B, T, d_model]\nRoPE approach:\nQ_rot = apply_rope(Q, positions); K_rot = apply_rope(K, positions)',
    formula: {
      title: 'Sinusoidal Positional Encoding (Vaswani et al., 2017)',
      latex: 'PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i/d}}\\right), \\quad PE_{(pos, 2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i/d}}\\right)',
      symbols: [
        { symbol: 'pos', meaning: 'Token index in the sequence (0, 1, 2, ...)' },
        { symbol: 'i', meaning: 'Dimension pair index across the embedding vector' },
        { symbol: 'd', meaning: 'Total embedding dimension (d_model)' },
      ],
      explanation:
        'Different frequencies let the model distinguish both nearby neighbors and long-range positions simultaneously.',
    },
    prerequisites: ['embeddings-and-vectors'],
    relatedTopics: ['transformer-overview', 'self-attention-qkv'],
    architectureNodeId: 'positional-info',
  },
];
