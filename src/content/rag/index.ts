import { LearningTopic } from '@/types/learning';

export const ragTopics: LearningTopic[] = [
  {
    id: 'rag-architecture',
    moduleId: 'rag-backend',
    title: 'Retrieval-Augmented Generation (RAG)',
    description:
      'Give an LLM access to private, fresh, or verifiable documents at runtime—without retraining its weights.',
    difficulty: 'beginner',
    estimatedMinutes: 10,
    objective:
      'Explain why RAG reduces hallucinations and enables up-to-date answers, and trace both the offline indexing and online query pipelines.',
    simpleExplanation:
      'Asking a pure LLM about your company’s private handbook is like giving a closed-book exam to a student who never read your handbook—they will guess! **RAG** turns it into an **open-book exam**: before the LLM answers, a fast search engine flips to the 3 most relevant pages of your documents and pastes them straight into the prompt so the model can read and cite real facts.',
    realWorldExample:
      'A customer support bot answers *"What is your 2026 refund policy?"* by retrieving the exact paragraph from your latest policy PDF and instructing the LLM: *"Answer using only the context below."*',
    technicalExplanation: `RAG consists of **two separate pipelines**:

1. **Offline Ingestion (Indexing)**:
   - Load documents (PDF, Markdown, SQL, HTML).
   - Split into overlapping **chunks**.
   - Generate dense **embedding vectors** for each chunk using an embedding model.
   - Store vectors + raw text + metadata in a **Vector Database**.

2. **Online Retrieval & Generation**:
   - Embed the user's question using the *same* embedding model.
   - Run **semantic search** (plus optional keyword/BM25 hybrid search & reranking) to fetch top-$k$ relevant chunks.
   - **Inject** retrieved chunks into the prompt alongside the user question.
   - Generate a grounded answer with citations.`,
    levels: {
      beginner:
        'RAG searches your own documents first, hands the best snippets to the AI, and asks the AI to answer using those snippets.',
      intermediate:
        'RAG separates knowledge (stored in an editable vector DB) from reasoning (handled by the LLM). You can update or delete documents instantly without expensive fine-tuning.',
      advanced:
        'Production RAG often adds hybrid retrieval (BM25 lexical + dense cosine similarity via Reciprocal Rank Fusion), cross-encoder reranking, query rewriting, metadata ACL filtering, and citation faithfulness evaluation.',
    },
    pipeline: [
      { label: 'User Query', detail: 'Question arrives at backend' },
      { label: 'Query Embedding', detail: 'Convert question to vector' },
      { label: 'Vector DB Search', detail: 'Find top-K similar chunks' },
      { label: 'Context Injection', detail: 'Insert chunks into prompt' },
      { label: 'Grounded LLM Reply', detail: 'Answer + source citations' },
    ],
    lowLevelDesign:
      'q_vec = embed(user_query)\nchunks = vector_db.search(q_vec, top_k=5, filter=tenant_id)\nprompt = format_prompt(system="Cite sources", context=chunks, question=user_query)\nreturn llm.stream(prompt)',
    prerequisites: ['embeddings-and-vectors', 'prompt-to-response-journey'],
    relatedTopics: ['vector-search-and-chunking', 'tool-calling-and-multimodal'],
    architectureNodeId: 'rag',
  },
  {
    id: 'vector-search-and-chunking',
    moduleId: 'rag-backend',
    title: 'Chunking, Vector DBs & Semantic Search',
    description:
      'Learn how long documents are split cleanly, indexed for millisecond nearest-neighbor search, and matched by meaning rather than exact keywords.',
    difficulty: 'intermediate',
    estimatedMinutes: 11,
    objective:
      'Explain chunk size vs. overlap trade-offs and understand why vector databases use Approximate Nearest Neighbor (ANN) indexes like HNSW.',
    simpleExplanation:
      'Keyword search only finds pages containing the exact words you typed: searching `"car repair"` might miss `"automobile maintenance"`. **Semantic search** compares meaning vectors instead, so both phrases sit right next to each other. **Chunking** chops huge books into bite-sized paragraphs with a slight overlap so sentences do not get sliced right in the middle of an important idea.',
    realWorldExample:
      'Splitting a 50-page manual into 400-token chunks with a 60-token overlap ensures each snippet fits comfortably inside the LLM prompt while preserving context across chunk boundaries.',
    technicalExplanation: `Key engineering decisions in retrieval systems:

- **Chunking Strategy**: Fixed-size token splits are simple, whereas recursive/structure-aware chunking (splitting by Markdown headings, paragraphs, or AST nodes) preserves semantic coherence.
- **Embedding Model Consistency**: Both documents and queries **must** be embedded with the same model version; vectors from different models live in incompatible coordinate spaces.
- **Vector Databases & ANN Indexes**: Brute-force cosine similarity scans every vector ($O(N \\cdot d)$). For millions of chunks, databases use **ANN algorithms** like **HNSW** (Hierarchical Navigable Small World graphs) or **IVF** (Inverted File indexes) to return near-exact top-$k$ neighbors in milliseconds.`,
    levels: {
      beginner:
        'Chunking slices big files into searchable pieces. Vector databases quickly find the pieces whose meaning matches your question.',
      intermediate:
        'Small chunks retrieve precise facts but may miss surrounding context; large chunks keep context but dilute the embedding vector. Overlap helps bridge boundary sentences.',
      advanced:
        'HNSW builds multi-layer proximity graphs enabling logarithmic-ish search latency with high recall, trading RAM footprint and index build time. Metadata pre-filtering ensures multi-tenant security before scoring candidates.',
    },
    pipeline: [
      { label: 'Raw Documents', detail: 'PDFs, docs, code, HTML' },
      { label: 'Chunk + Overlap', detail: 'Keep semantic units intact' },
      { label: 'Embed Chunks', detail: 'Dense vectors + metadata' },
      { label: 'HNSW / Vector Index', detail: 'Fast approximate NN search' },
    ],
    lowLevelDesign:
      'record = { id, text, vector: float[d], metadata: { source, page, updated_at } }\nvector_db.upsert(record)\nhits = vector_db.query(q_vec, k=5, metric="cosine")',
    prerequisites: ['rag-architecture'],
    relatedTopics: ['rag-architecture', 'embeddings-and-vectors'],
    architectureNodeId: 'vector-db',
    playgroundTab: 'embeddings',
  },
  {
    id: 'tool-calling-and-multimodal',
    moduleId: 'rag-backend',
    title: 'Tool Calling, Function Execution & Multimodal AI',
    description:
      'See how LLMs safely trigger APIs, run code, query databases, and process images or audio alongside text.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Clarify that the LLM itself does not execute functions—it outputs structured JSON arguments that the backend runs—and explain how multimodal tokens work.',
    simpleExplanation:
      'An LLM trapped in a box cannot check live weather or query your SQL database. With **Tool Calling**, you give the model a menu of available functions. When you ask *"What is the weather in Tokyo?"*, the model does **not** run code itself—it writes a polite structured slip: `{ "tool": "get_weather", "city": "Tokyo" }`. Your **backend** runs the actual API call, sends the result back to the model, and the model writes the friendly final answer.',
    realWorldExample:
      'When asked to calculate `384729 * 918273`, a reliable AI app lets the model call a `calculator` tool instead of guessing mental arithmetic, guaranteeing an exact result.',
    technicalExplanation: `**Tool Calling Loop**:
1. Backend includes JSON Schema definitions of allowed tools in the prompt.
2. LLM decides to emit a structured **tool call** (name + JSON arguments) instead of plain text.
3. **Backend executes** the actual function after validating arguments and permissions.
4. Backend appends a \`tool\` role message containing the execution result to conversation history.
5. LLM runs a second turn to synthesize the final user-facing response (or call another tool in agentic loops).

**Multimodal AI**: Extends the exact same Transformer backbone beyond text by converting non-text modalities (image patches via a Vision Transformer, audio spectrograms, video frames) into **embedding vectors in the same shared hidden dimension $d_{\\text{model}}$**, feeding them alongside text tokens!`,
    levels: {
      beginner:
        'Tool calling lets the AI request actions like searching the web or running math. Your server safely performs the action and hands back the result.',
      intermediate:
        'The LLM only emits structured JSON describing which function and arguments it wants. Your application validates, authorizes, executes, and returns the output as a new context message.',
      advanced:
        'Modern APIs enforce valid tool JSON using constrained decoding (finite-state machine masks over logits matching the JSON schema). For security, tool execution must always treat LLM-generated arguments as untrusted user input.',
    },
    pipeline: [
      { label: 'Tools Schema', detail: 'JSON specs sent in prompt' },
      { label: 'LLM Tool Call', detail: 'Emits { name, args }' },
      { label: 'Backend Executes', detail: 'Validate & run real function' },
      { label: 'Return Result', detail: 'Append tool output message' },
      { label: 'Final Answer', detail: 'LLM synthesizes response' },
    ],
    lowLevelDesign:
      'msg = llm(messages, tools=schemas)\nif msg.tool_calls:\n  for call in msg.tool_calls:\n    result = registry[call.name](**validate(call.args))\n    messages.append({ role: "tool", content: result })\n  return llm(messages)',
    prerequisites: ['rag-architecture'],
    relatedTopics: ['rag-architecture', 'prompt-construction-and-api'],
    architectureNodeId: 'tool-calling',
  },
];
