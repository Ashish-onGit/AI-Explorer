import { LearningTopic } from '@/types/learning';

export const fullStackTopics: LearningTopic[] = [
  {
    id: 'prompt-construction-and-api',
    moduleId: 'full-stack-ai',
    title: 'Prompt Construction & Backend API',
    description:
      'Understand how chat apps pack system prompts, conversation history, retrieved context, and user input into a single structured request.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Describe chat message roles (system, user, assistant, tool) and explain how stateless LLM APIs maintain multi-turn conversations.',
    simpleExplanation:
      'LLMs have goldfish memory between API calls—they forget you the instant a reply finishes. So when you send a second message, your backend quietly bundles the **instruction card** (system prompt), the **entire chat transcript so far**, any **reference snippets** (RAG), and your **new message** into one neat envelope and ships it to the model.',
    realWorldExample:
      'When you ask *"Make it shorter"*, the LLM only understands what *"it"* refers to because your backend re-sent your previous question and its previous answer right before *"Make it shorter"*.',
    technicalExplanation: `Most LLM APIs accept an ordered array of typed messages serialized with a **chat template** (special delimiter tokens marking speaker boundaries so the model never confuses user input with instructions):

- **\`system\`**: High-priority behavioral instructions, tone, formatting rules, and tool rules.
- **\`user\`**: End-user prompt (and injected RAG context when applicable).
- **\`assistant\`**: Prior model outputs (including tool call requests).
- **\`tool\`**: Outputs returned by backend function execution.

Because prompts have a finite **context window**, backends manage memory via sliding windows, older-turn summarization, or token budget truncation.`,
    levels: {
      beginner:
        'Each chat message carries a role label (system, user, assistant). The backend sends the recent conversation history every time so the AI stays on topic.',
      intermediate:
        'Your tokenizer formats the structured message array into one flat string using special role-boundary tokens before sending it into the Transformer.',
      advanced:
        'Keep static system prompts and tool definitions at the exact prefix of every request so inference providers can hit **prompt/prefix caches**, dramatically cutting TTFT and input token costs. Always defend against prompt injection by separating untrusted documents clearly from instructions.',
    },
    pipeline: [
      { label: 'Frontend Input', detail: 'User text + validation' },
      { label: 'HTTP POST /api/chat', detail: 'Auth, rate limit, payload' },
      { label: 'Assemble Context', detail: 'System + history + RAG + user' },
      { label: 'Chat Template', detail: 'Serialize roles to tokens' },
    ],
    lowLevelDesign:
      'POST /api/chat\nBody: { messages: Message[], conversationId: string }\nBackend:\n  system = loadSystemPrompt()\n  context = trimToTokenBudget([system, ...history, userMsg])\n  stream = llmClient.createStream({ messages: context })',
    codeExample: {
      title: 'Structured Chat Payload',
      language: 'typescript',
      code: `interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

const payload: { messages: ChatMessage[]; stream: boolean } = {
  stream: true,
  messages: [
    { role: 'system', content: 'You are a concise TypeScript tutor.' },
    { role: 'user', content: 'Explain generics in one sentence.' },
    { role: 'assistant', content: 'Generics let you write reusable code that preserves type safety across different types.' },
    { role: 'user', content: 'Show a tiny example.' },
  ],
};`,
      lineNotes: [
        { line: '7', note: 'Requests incremental streaming chunks instead of waiting for full completion.' },
        { line: '9-12', note: 'Full history must accompany each new turn because inference is stateless.' },
      ],
    },
    prerequisites: ['prompt-to-response-journey'],
    relatedTopics: ['streaming-sse-websockets', 'rag-architecture'],
    architectureNodeId: 'prompt-construction',
  },
  {
    id: 'streaming-sse-websockets',
    moduleId: 'full-stack-ai',
    title: 'Response Streaming: SSE vs. WebSockets',
    description:
      'Learn how backends push generated tokens instantaneously to browsers using Server-Sent Events (SSE) and when to choose WebSockets.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Compare buffered JSON responses, Server-Sent Events (SSE), and WebSockets for streaming LLM outputs.',
    simpleExplanation:
      'Waiting for a full AI answer before displaying anything is like waiting for an author to print an entire book before letting you read page 1. **Streaming** lets words appear the instant they are written. **Server-Sent Events (SSE)** is a simple one-way conveyor belt over regular HTTP (perfect for server → browser text streaming). **WebSockets** is a two-way walkie-talkie (great for live voice or real-time collaborative sessions).',
    realWorldExample:
      'Standard AI chat endpoints use HTTP `POST` with `Content-Type: text/event-stream`, emitting lines like `data: {"delta":"Hello"}\\n\\n` followed by `data: [DONE]\\n\\n`.',
    technicalExplanation: `Comparing streaming transports for AI applications:

| Transport | Direction | Protocol | Best Fit |
| :--- | :--- | :--- | :--- |
| **Standard JSON** | Request / Response | HTTP | Short structured outputs, background jobs |
| **SSE (\`text/event-stream\`)** | Server → Client | Standard HTTP | Most LLM chat apps, simple proxies & auth |
| **WebSockets** | Full-duplex bi-directional | WS upgrade | Realtime voice AI, barge-in interruptions |

SSE works seamlessly with standard HTTP headers, CDNs, proxies, and \`fetch\` streaming via \`response.body.getReader()\`. Remember to handle **client disconnects** using \`AbortController\` so the backend cancels GPU generation immediately when a user clicks Stop!`,
    levels: {
      beginner:
        'SSE streams text chunks over ordinary HTTP as the AI generates them, making replies feel fast and responsive.',
      intermediate:
        'Each SSE frame ends with a blank line (`\\n\\n`). Frontend code reads UTF-8 byte chunks, buffers partial lines, parses JSON deltas, and appends text until `[DONE]`.',
      advanced:
        'TCP packets do **not** respect SSE message boundaries—one chunk may contain half a JSON line or three events glued together! Always implement a line buffer and propagate `AbortSignal` end-to-end to avoid paying for abandoned GPU decode steps.',
    },
    pipeline: [
      { label: 'LLM Yields Token', detail: 'Detokenized text delta' },
      { label: 'SSE Frame Encode', detail: 'data: {"delta":"..."}\\n\\n' },
      { label: 'HTTP Chunked Stream', detail: 'Flushed immediately over TCP' },
      { label: 'Browser Stream Reader', detail: 'Decode UTF-8 & parse lines' },
    ],
    lowLevelDesign:
      'Headers:\n  Content-Type: text/event-stream\n  Cache-Control: no-cache\n  Connection: keep-alive\nFrame:\n  data: {"delta":"AI"}\\n\\n',
    codeExample: {
      title: 'Reading an SSE Stream with fetch()',
      language: 'typescript',
      code: `const res = await fetch('/api/chat', { method: 'POST', signal: abortCtrl.signal });
const reader = res.body!.getReader();
const decoder = new TextDecoder();
let buffer = '';

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });

  const lines = buffer.split('\\n');
  buffer = lines.pop() ?? ''; // keep incomplete trailing line

  for (const line of lines) {
    if (!line.startsWith('data: ')) continue;
    const data = line.slice(6).trim();
    if (data === '[DONE]') return;
    onToken(JSON.parse(data).delta);
  }
}`,
      lineNotes: [
        { line: '9', note: '{ stream: true } prevents splitting multi-byte UTF-8 emojis across chunk boundaries.' },
        { line: '11-12', note: 'Buffers partial frames because TCP chunks rarely align with event lines.' },
      ],
    },
    prerequisites: ['prompt-construction-and-api', 'autoregressive-generation'],
    relatedTopics: ['react-streaming-rendering', 'autoregressive-generation'],
    architectureNodeId: 'sse',
    playgroundTab: 'streaming',
  },
  {
    id: 'react-streaming-rendering',
    moduleId: 'full-stack-ai',
    title: 'React State, Markdown, Code & Math Rendering',
    description:
      'Trace the final mile inside the browser: safely updating React state as chunks arrive and rendering rich formatted Markdown, syntax-highlighted code, and KaTeX math.',
    difficulty: 'intermediate',
    estimatedMinutes: 9,
    objective:
      'Understand how incoming text chunks flow through React state, Markdown AST parsing, syntax highlighting, KaTeX, and smooth DOM updates without jank.',
    simpleExplanation:
      'Receiving streamed chunks in React is like assembling a live newsletter while words arrive over the fax machine. React keeps a growing string in state, re-parses it into headings, bold text, tables, code blocks, and math formulas, and updates only the parts of the page that actually changed.',
    realWorldExample:
      'When an AI streams a Python code block starting with ```` ```python ````, the Markdown parser recognizes an open fenced block immediately, renders the syntax-highlighted card, and smoothly fills in each new line as tokens arrive.',
    technicalExplanation: `The browser rendering pipeline converts raw string deltas into polished UI:

1. **Stream Reader**: Decodes incoming bytes and invokes an updater callback.
2. **React State (Throttled / Batched)**: Appends delta to the active assistant message. At very high token speeds (100+ tokens/sec), batching updates per \`requestAnimationFrame\` avoids redundant re-renders and layout thrashing.
3. **Markdown AST Parser** (\`react-markdown\` + \`remark-gfm\`): Converts text safely into React elements (avoiding \`dangerouslySetInnerHTML\` XSS risks!).
4. **Syntax Highlighting** (Prism / Shiki): Tokenizes code fences into colored spans.
5. **Math Rendering** (KaTeX): Compiles LaTeX expressions into crisp typography.
6. **DOM Reconciliation**: React updates only modified DOM nodes and optionally auto-scrolls if the user is near the bottom.`,
    levels: {
      beginner:
        'Each arriving chunk appends to a message in React state. React automatically redraws the Markdown, code colors, and math formulas as the text grows.',
      intermediate:
        'Using react-markdown creates real React virtual DOM nodes rather than injecting raw HTML strings, keeping user-facing AI apps protected against cross-site scripting (XSS).',
      advanced:
        'For long streaming conversations, memoize completed messages (`React.memo`) so only the actively streaming message re-parses Markdown on each tick, and pause auto-scroll the moment the user scrolls upward to read earlier content.',
    },
    pipeline: [
      { label: 'Stream Delta', detail: 'Text chunk received' },
      { label: 'React State', detail: 'Append to active message' },
      { label: 'Markdown + GFM', detail: 'Parse AST safely to JSX' },
      { label: 'Prism & KaTeX', detail: 'Highlight code & render math' },
      { label: 'DOM Commit', detail: 'Minimal diff painted to screen' },
    ],
    lowLevelDesign:
      'setMessages(prev => prev.map((m, i) =>\n  i === lastIdx ? { ...m, content: m.content + delta } : m\n))\n// Render: <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>',
    prerequisites: ['streaming-sse-websockets'],
    relatedTopics: ['streaming-sse-websockets', 'prompt-to-response-journey'],
    architectureNodeId: 'react-state',
    playgroundTab: 'streaming',
  },
];
