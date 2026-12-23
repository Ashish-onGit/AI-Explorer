import { LearningModule } from '@/types/learning';

export const MODULES: LearningModule[] = [
  {
    id: 'fundamentals',
    number: 1,
    title: 'AI, ML and Deep Learning Fundamentals',
    shortTitle: 'AI Fundamentals',
    description:
      'Build a crystal-clear mental model of how Artificial Intelligence, Machine Learning, Deep Learning, and Large Language Models relate to each other.',
    icon: 'Compass',
    color: 'purple',
    estimatedMinutes: 25,
    category: 'Foundations',
    topicIds: [
      'ai-ml-dl-hierarchy',
      'how-llms-work-overview',
      'prompt-to-response-journey',
    ],
  },
  {
    id: 'tokenization-embeddings',
    number: 2,
    title: 'Tokenization and Embeddings',
    shortTitle: 'Tokenization & Embeddings',
    description:
      'Learn how raw human text is segmented into subword tokens, mapped to integer IDs, and lifted into dense numerical vectors that capture meaning.',
    icon: 'Binary',
    color: 'cyan',
    estimatedMinutes: 35,
    category: 'Representation',
    topicIds: [
      'tokenization-basics',
      'subword-algorithms',
      'embeddings-and-vectors',
      'positional-information',
    ],
  },
  {
    id: 'neural-networks',
    number: 3,
    title: 'Neural Networks and Mathematics',
    shortTitle: 'Neural Nets & Math',
    description:
      'Understand tensors, forward propagation, loss functions, cross-entropy, backpropagation, gradient descent, and AdamW without unnecessary intimidation.',
    icon: 'Sigma',
    color: 'orange',
    estimatedMinutes: 40,
    category: 'Core Math',
    topicIds: [
      'tensors-and-forward-pass',
      'loss-and-cross-entropy',
      'backpropagation-and-optimizers',
    ],
  },
  {
    id: 'transformers',
    number: 4,
    title: 'Transformer Architecture',
    shortTitle: 'Transformers',
    description:
      'Explore the breakthrough architecture behind modern LLMs: decoder-only blocks, self-attention (Q, K, V), multi-head attention, causal masking, and FFNs.',
    icon: 'Network',
    color: 'pink',
    estimatedMinutes: 50,
    category: 'Architecture',
    topicIds: [
      'transformer-overview',
      'self-attention-qkv',
      'multi-head-and-masking',
      'ffn-residuals-layernorm',
    ],
  },
  {
    id: 'training-prediction',
    number: 5,
    title: 'LLM Training and Prediction',
    shortTitle: 'Training & Prediction',
    description:
      'See how models learn from massive datasets, convert hidden states into logits and probabilities, and pick the next token via sampling strategies.',
    icon: 'Sliders',
    color: 'green',
    estimatedMinutes: 40,
    category: 'Training & Decoding',
    topicIds: [
      'logits-softmax-probabilities',
      'decoding-strategies',
      'pretraining-sft-alignment',
    ],
  },
  {
    id: 'inference',
    number: 6,
    title: 'LLM Inference Engineering',
    shortTitle: 'Inference Engineering',
    description:
      'Discover how production systems make autoregressive generation fast and practical using KV caching, stopping rules, batching, and quantization.',
    icon: 'Zap',
    color: 'blue',
    estimatedMinutes: 35,
    category: 'Systems',
    topicIds: [
      'autoregressive-generation',
      'kv-cache-and-performance',
      'quantization-and-batching',
    ],
  },
  {
    id: 'rag-backend',
    number: 7,
    title: 'RAG and AI Backend',
    shortTitle: 'RAG & Backend',
    description:
      'Connect LLMs to private, up-to-date knowledge and external tools through document chunking, vector databases, semantic search, and tool calling.',
    icon: 'Database',
    color: 'yellow',
    estimatedMinutes: 40,
    category: 'Applied AI',
    topicIds: [
      'rag-architecture',
      'vector-search-and-chunking',
      'tool-calling-and-multimodal',
    ],
  },
  {
    id: 'full-stack-ai',
    number: 8,
    title: 'Full-Stack AI Application',
    shortTitle: 'Full-Stack AI',
    description:
      'Follow tokens from backend SSE streams all the way to React state, incremental Markdown parsing, syntax highlighting, KaTeX math, and final UI rendering.',
    icon: 'Layers',
    color: 'cyan',
    estimatedMinutes: 35,
    category: 'Frontend & UX',
    topicIds: [
      'prompt-construction-and-api',
      'streaming-sse-websockets',
      'react-streaming-rendering',
    ],
  },
];

export function getModuleById(id: string): LearningModule | undefined {
  return MODULES.find((m) => m.id === id);
}
