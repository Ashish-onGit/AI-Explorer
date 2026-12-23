export interface GroqStreamResult {
  fullText: string;
  chunks: string[];
  model: string;
  ttftMs: number;
  totalMs: number;
}

export interface StreamOptions {
  apiKey: string;
  model: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  signal?: AbortSignal;
  onChunk?: (chunk: string, accumulated: string) => void;
}

export const GROQ_MODELS = [
  { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile' },
  { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant (Ultra Fast)' },
  { id: 'gemma2-9b-it', label: 'Gemma 2 9B IT' },
];

const KEY_STORAGE = 'ai-explorer-groq-key';

export function getSavedGroqKey(): string {
  const envKey = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  if (envKey && envKey.trim()) return envKey.trim();
  try {
    return window.localStorage.getItem(KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveGroqKey(key: string): void {
  try {
    if (key.trim()) {
      window.localStorage.setItem(KEY_STORAGE, key.trim());
    } else {
      window.localStorage.removeItem(KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Calls Groq's OpenAI-compatible SSE streaming endpoint directly from the browser
 * when the user supplies their own key. No API key is ever bundled in source code.
 */
export async function streamGroqCompletion({
  apiKey,
  model,
  prompt,
  systemPrompt = 'You are AI Explorer, a concise and clear technical educator. Answer in 2-4 crisp sentences or short bullets so learners can easily watch streaming chunks.',
  temperature = 0.6,
  signal,
  onChunk,
}: StreamOptions): Promise<GroqStreamResult> {
  const start = performance.now();
  let ttftMs = 0;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature,
      max_tokens: 320,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    let message = `Groq API error (${res.status})`;
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) message = errJson.error.message;
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('ReadableStream not supported by this browser response.');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  const chunks: string[] = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          if (ttftMs === 0) {
            ttftMs = Math.round(performance.now() - start);
          }
          chunks.push(delta);
          fullText += delta;
          onChunk?.(delta, fullText);
        }
      } catch {
        // skip malformed keep-alive fragments
      }
    }
  }

  return {
    fullText,
    chunks,
    model,
    ttftMs,
    totalMs: Math.round(performance.now() - start),
  };
}

/**
 * Deterministic offline simulation fallback so Prompt Journey works 100% offline
 * when no API key is provided.
 */
export function buildSimulatedResponse(prompt: string): {
  fullText: string;
  chunks: string[];
} {
  const snippet = prompt.trim().slice(0, 48);
  const chunks = [
    'Great question',
    ` about "${snippet}${prompt.trim().length > 48 ? '...' : ''}". `,
    'Inside an LLM, ',
    'your prompt is first split ',
    'into **subword tokens**, ',
    'converted into **embeddings**, ',
    'and processed by stacked ',
    '**Transformer self-attention** layers. ',
    'Finally, logits pass through **softmax** ',
    'and each chosen token streams back ',
    'over **SSE** to React!',
  ];
  return {
    fullText: chunks.join(''),
    chunks,
  };
}
