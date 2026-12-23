import { LearningTopic } from '@/types/learning';

export const fundamentalsTopics: LearningTopic[] = [
  {
    id: 'ai-ml-dl-hierarchy',
    moduleId: 'fundamentals',
    title: 'AI, ML, Deep Learning & LLMs',
    description:
      'Understand the nested relationship between Artificial Intelligence, Machine Learning, Deep Learning, and Large Language Models.',
    difficulty: 'beginner',
    estimatedMinutes: 8,
    objective:
      'Distinguish AI, Machine Learning, Deep Learning, and LLMs clearly and explain what makes modern language models fundamentally different from rule-based software.',
    simpleExplanation:
      'Think of these four terms like Russian nesting dolls. Artificial Intelligence is the biggest doll: any computer program that performs tasks requiring human-like reasoning or perception. Inside it sits Machine Learning, where computers learn patterns from examples instead of being given hand-written rules. Inside ML sits Deep Learning, which uses many-layered neural networks. And inside Deep Learning sit Large Language Models (LLMs)—huge neural networks trained specifically to predict and generate language.',
    realWorldExample:
      'A classic spam filter built with `if email contains "free money"` is rule-based AI. A spam filter that learns from millions of labeled emails is Machine Learning. A voice assistant transcribing noisy speech uses Deep Learning. A coding assistant that drafts, explains, and refactors TypeScript is powered by an LLM.',
    technicalExplanation: `Traditional software relies on **explicit rules**: developers write deterministic logic mapping inputs to outputs. Machine Learning inverts this paradigm—it takes **data + target outcomes** and optimizes parameters $\\theta$ to minimize prediction error.

| Layer | Paradigm | Typical Representation | Example |
| :--- | :--- | :--- | :--- |
| **AI** | Intelligent behavior | Rules, search, planning, or learned models | Chess engine, pathfinding |
| **ML** | Learn from data | Statistical models, trees, linear weights | Fraud detection, recommendations |
| **Deep Learning** | Multi-layer representation learning | Deep neural networks trained via backpropagation | Image classification, speech recognition |
| **LLMs** | Self-supervised sequence modeling | Billion-parameter Transformer networks | Chat assistants, code generation |

Modern LLMs are typically trained with **next-token prediction**: given a prefix of tokens, estimate the probability distribution over what token comes next.`,
    levels: {
      beginner:
        'AI is the broad goal of smart software. ML teaches computers using examples. Deep Learning uses multi-layer brain-inspired networks. LLMs are very large deep learning models trained to read and write text.',
      intermediate:
        'Instead of manually engineering features (like counting word frequencies), Deep Learning stacks parameterized layers that automatically learn hierarchical representations. LLMs scale this idea with Transformer architectures trained on vast corpora using self-supervised next-token prediction.',
      advanced:
        'Formally, an autoregressive LLM parameterizes a conditional distribution $P_\\theta(x_t \\mid x_1, \\dots, x_{t-1})$ over a discrete vocabulary $V$. By factorizing the joint probability via the chain rule of probability, training maximizes log-likelihood across long sequences without requiring manual labels.',
    },
    pipeline: [
      { label: 'Artificial Intelligence', detail: 'Broad goal of intelligent systems' },
      { label: 'Machine Learning', detail: 'Learn statistical patterns from data' },
      { label: 'Deep Learning', detail: 'Layered neural networks learn features' },
      { label: 'LLMs', detail: 'Large Transformers modeling token sequences' },
    ],
    lowLevelDesign:
      'Rule-Based System: Input → Hand-coded IF/ELSE → Output.\nML System: (Data, Parameters θ) → Model Function f_θ(x) → Prediction → Loss → Update θ.',
    formula: {
      title: 'Chain Rule Factorization in Autoregressive Language Models',
      latex: 'P(x_1, x_2, \\dots, x_T) = \\prod_{t=1}^{T} P_\\theta(x_t \\mid x_1, \\dots, x_{t-1})',
      symbols: [
        { symbol: 'x_t', meaning: 'The token at sequence position t' },
        { symbol: 'T', meaning: 'Total number of tokens in the sequence' },
        { symbol: '\\theta', meaning: 'The learned numerical parameters (weights) of the model' },
        { symbol: 'P_\\theta(\\cdot)', meaning: 'Probability assigned by the model given previous tokens' },
      ],
      explanation:
        'Every time an LLM writes a paragraph, it is simply multiplying together step-by-step next-token probabilities conditioned on everything that came before.',
    },
    codeExample: {
      title: 'Rule-Based Logic vs. Parameterized Prediction (Conceptual)',
      language: 'python',
      code: `# Rule-based: developer writes exact conditions
def rule_based_sentiment(text: str) -> str:
    if "great" in text.lower() or "love" in text.lower():
        return "positive"
    return "neutral"

# Learned model (conceptual): output depends on numeric weights
def linear_score(features: list[float], weights: list[float], bias: float) -> float:
    return sum(f * w for f, w in zip(features, weights)) + bias`,
      lineNotes: [
        { line: '2-5', note: 'Fragile to sarcasm, typos, and unseen phrasing.' },
        { line: '8-9', note: 'ML replaces hard-coded branches with tunable numbers (weights & bias).' },
      ],
    },
    prerequisites: [],
    relatedTopics: ['how-llms-work-overview', 'prompt-to-response-journey', 'transformer-overview'],
    architectureNodeId: 'lvl1-group',
  },
  {
    id: 'how-llms-work-overview',
    moduleId: 'fundamentals',
    title: 'How Large Language Models Think',
    description:
      'Demystify what happens inside an LLM: it does not look up canned sentences—it performs fast matrix math to predict one token at a time.',
    difficulty: 'beginner',
    estimatedMinutes: 8,
    objective:
      'Explain why an LLM is a probabilistic next-token predictor rather than a search database, and describe the core cycle from text to next token.',
    simpleExplanation:
      'Imagine a remarkably well-read improvisational writer. When you hand them half a sentence, they do not flip through a filing cabinet for an exact saved answer. Instead, they absorb the context, weigh which next word or word-piece fits best, write it down, re-read the updated sentence, and repeat until the thought is complete.',
    realWorldExample:
      'When you type "The capital of France is", the model assigns high probability to " Paris" and low probability to " banana". By repeating that single skill—conditioned on instructions, code, and reasoning—remarkably capable assistants emerge.',
    technicalExplanation: `An LLM does **not** store web pages as verbatim records and retrieve them like a SQL query. Instead, during training, billions of floating-point weights adjust so that the network compresses statistical, syntactic, and semantic structure from text.

At inference time, the core loop is strictly numerical:
1. **Tokenize**: convert raw string into integer token IDs.
2. **Embed**: look up a dense vector for each token ID and add positional information.
3. **Transform**: pass the tensor through stacked Transformer layers with self-attention and feed-forward networks.
4. **Project**: map the final hidden state to scores (*logits*) over the entire vocabulary.
5. **Sample**: apply softmax and a decoding rule to select the next token ID.
6. **Repeat**: append the new token and continue until a stop condition fires.`,
    levels: {
      beginner:
        'An LLM predicts the most fitting next piece of text over and over again, using everything said so far as context.',
      intermediate:
        'Text enters as numbers (token IDs), becomes vectors (embeddings), gets mixed across context by Transformer blocks, and exits as a probability distribution over the vocabulary so one token can be picked.',
      advanced:
        'Modern LLMs are typically decoder-only Transformers with no built-in memory across API calls—each request is stateless. Conversation continuity exists purely because the backend re-sends prior turns (often accelerated via KV caching during generation).',
    },
    pipeline: [
      { label: 'Raw Prompt', detail: 'String of characters' },
      { label: 'Token IDs', detail: 'Discrete integers from vocabulary' },
      { label: 'Embeddings', detail: 'Dense floating-point vectors' },
      { label: 'Transformer Layers', detail: 'Context mixing via attention' },
      { label: 'Logits & Softmax', detail: 'Probabilities over vocabulary' },
      { label: 'Next Token', detail: 'Selected and appended to context' },
    ],
    lowLevelDesign:
      'String → Tokenizer → int[] → Embedding[V, d] → Tensor[seq_len, d] → N × TransformerBlock → Linear[d, V] → Softmax → Sampler → Token ID → Detokenizer.',
    callout: {
      title: 'Important Accuracy Note',
      variant: 'info',
      content:
        'Different LLM families vary substantially in vocabulary size, attention variants (e.g. MHA, GQA, MQA), normalization (LayerNorm vs RMSNorm), and positional encodings (RoPE, ALiBi, learned). The pipeline taught here represents the core shared blueprint.',
    },
    prerequisites: ['ai-ml-dl-hierarchy'],
    relatedTopics: ['tokenization-basics', 'self-attention-qkv', 'autoregressive-generation'],
    architectureNodeId: 'llm',
    playgroundTab: 'generation',
  },
  {
    id: 'prompt-to-response-journey',
    moduleId: 'fundamentals',
    title: 'End-to-End Prompt to Response',
    description:
      'Trace a single message across the entire stack—from a React textarea to HTTP, backend prompt assembly, GPU inference, SSE streaming, and back to the DOM.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Connect frontend engineering, backend APIs, and LLM internals into one unified mental picture.',
    simpleExplanation:
      'Sending a prompt to an AI app is like ordering a custom dish at an open kitchen. You write your order (frontend UI), a waiter carries it to the kitchen (HTTP request), the chef organizes your ticket with allergies and previous courses (backend prompt construction), cooks one element at a time (autoregressive LLM), and serves plates as they finish (streaming) so your table can read while the rest cooks.',
    realWorldExample:
      'In a chat interface, you hit Enter and start seeing words appear within a fraction of a second even though the full 500-word answer takes several seconds to generate. That responsiveness comes from streaming tokens back over Server-Sent Events (SSE) as soon as each one is sampled.',
    technicalExplanation: `A full-stack AI interaction crosses **nine distinct engineering boundaries**:

- **Client Input Layer**: React validates input, updates optimistic UI, and sends an HTTP \`POST\`.
- **Backend API Layer**: Authenticates, checks rate limits, appends system instructions and conversation history (and optionally RAG context).
- **Tokenization & Embedding**: Converts prompt string to token IDs and then floating-point tensors.
- **Model Forward Pass**: Executes stacked Transformer blocks on accelerators (GPUs/TPUs).
- **Decoding Loop**: Samples one token at a time using logits, softmax, and KV cache.
- **Transport Stream**: Emits detokenized text deltas via SSE or WebSockets.
- **Incremental UI Rendering**: React reads chunks, updates state, parses Markdown, highlights code, renders KaTeX, and paints the DOM.`,
    levels: {
      beginner:
        'Your browser sends your message to a server, the server formats it for the AI model, the model creates the reply word-by-word, and the server streams those words back to your screen.',
      intermediate:
        'Because LLM inference is stateless, the backend assembles the full conversation history (plus system prompts and retrieved documents) on every turn. Streaming avoids waiting for the entire response before showing output.',
      advanced:
        'Latency splits into TTFT (Time to First Token, dominated by prefill compute over input tokens) and TPOT (Time Per Output Token, typically memory-bandwidth bound during decode). Good UX minimizes both via KV caching, streaming SSE chunks, and non-blocking incremental React updates.',
    },
    pipeline: [
      { label: 'React Input', detail: 'User hits Send' },
      { label: 'HTTP POST', detail: 'JSON payload sent to API' },
      { label: 'Prompt Assembly', detail: 'System + history + user msg' },
      { label: 'LLM Inference', detail: 'Prefill + autoregressive decode' },
      { label: 'SSE Stream', detail: 'Text chunks pushed over HTTP' },
      { label: 'DOM Render', detail: 'Markdown, code & math painted' },
    ],
    lowLevelDesign:
      'Browser(textarea) → fetch("/api/chat") → Backend(assemble messages[]) → Inference Server(prefill + decode loop) → SSE("data: {delta}") → ReadableStream → React state → Markdown/KaTeX/Prism → DOM.',
    prerequisites: ['ai-ml-dl-hierarchy'],
    relatedTopics: ['prompt-construction-and-api', 'streaming-sse-websockets', 'react-streaming-rendering'],
    architectureNodeId: 'root',
    playgroundTab: 'streaming',
  },
];
