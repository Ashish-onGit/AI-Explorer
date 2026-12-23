import { LearningTopic } from '@/types/learning';

export const trainingPredictionTopics: LearningTopic[] = [
  {
    id: 'logits-softmax-probabilities',
    moduleId: 'training-prediction',
    title: 'LM Head, Logits & Softmax',
    description:
      'Trace how the final hidden vector is projected into a score for every token in the vocabulary and normalized into probabilities.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Explain the difference between raw logits and softmax probabilities, and trace the shape change from d_model to vocab_size.',
    simpleExplanation:
      'After the last Transformer block finishes thinking, it holds one rich summary vector for the next position. The **Language Modeling Head** compares that vector against every single word in its dictionary and gives each word an unnormalized raw score (**logit**), like +8.2 for "Delhi" and -1.4 for "banana". **Softmax** then squashes all those arbitrary scores into clean percentages that add up to exactly 100%.',
    realWorldExample:
      'If the raw logits for `[Delhi, Mumbai, London, India]` are `[6.2, 4.1, 2.0, 1.2]`, softmax exponentiates and normalizes them into roughly `[87%, 11%, 1.3%, 0.6%]` (illustrative values).',
    technicalExplanation: `The final Transformer output tensor at the last token position has shape $[d_{\\text{model}}]$.

1. **Language Modeling Head (LM Head)**: A linear projection matrix $W_{\\text{lm}} \\in \\mathbb{R}^{d_{\\text{model}} \\times |V|}$ transforms the hidden state into $|V|$ unnormalized scores called **logits** ($\\mathbf{z} \\in \\mathbb{R}^{|V|}$).
2. **Softmax Function**: Converts arbitrary real numbers $z_i \\in (-\\infty, +\\infty)$ into a valid discrete probability distribution $p_i \\in (0, 1)$ with $\\sum_i p_i = 1$.

Because \`exp(z)\` grows rapidly, **relative differences** between logits matter hugely: increasing a logit by +2 multiplies its relative probability weight by $e^2 \\approx 7.4\\times$.`,
    levels: {
      beginner:
        'Logits are raw preference scores for every possible next word. Softmax turns those raw scores into percentages summing to 100%.',
      intermediate:
        'The LM head is a linear layer expanding dimension d_model up to vocab_size |V|. Softmax exponentiates each logit and divides by the total sum of exponentials.',
      advanced:
        'To avoid floating-point overflow (e.g., `exp(1000) = inf`), implementations always subtract `max(z)` from every logit before exponentiating—mathematically identical because the constant factor cancels in numerator and denominator.',
    },
    pipeline: [
      { label: 'Final Hidden State', detail: 'Vector of length d_model' },
      { label: 'LM Head Linear', detail: 'Projects to length |V|' },
      { label: 'Logits (z)', detail: 'Unbounded raw scores' },
      { label: 'Softmax', detail: 'Valid probabilities Σp = 1' },
    ],
    lowLevelDesign:
      'logits = final_hidden @ W_lm   // [vocab_size]\nz_shifted = logits - max(logits)\nprobs = exp(z_shifted) / sum(exp(z_shifted))',
    formula: {
      title: 'Softmax Probability Distribution',
      latex: 'p_i = \\text{softmax}(\\mathbf{z})_i = \\frac{e^{z_i / \\tau}}{\\sum_{j=1}^{|V|} e^{z_j / \\tau}}',
      symbols: [
        { symbol: 'z_i', meaning: 'Raw logit score for vocabulary token i' },
        { symbol: '|V|', meaning: 'Total vocabulary size' },
        { symbol: '\\tau', meaning: 'Temperature scaling parameter (defaults to 1.0)' },
        { symbol: 'p_i', meaning: 'Final probability assigned to token i' },
      ],
    },
    codeExample: {
      title: 'Numerically Stable Softmax in TypeScript',
      language: 'typescript',
      code: `function softmax(logits: number[], temperature = 1.0): number[] {
  const scaled = logits.map((z) => z / Math.max(temperature, 0.05));
  const maxLogit = Math.max(...scaled);
  const exps = scaled.map((z) => Math.exp(z - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

console.log(softmax([6.2, 4.1, 2.0, 1.2]).map((p) => (p * 100).toFixed(1) + "%"));`,
      lineNotes: [
        { line: '2', note: 'Divides logits by temperature before exponentiation.' },
        { line: '3-4', note: 'Shifts logits by maxLogit to prevent numerical overflow.' },
      ],
    },
    prerequisites: ['ffn-residuals-layernorm'],
    relatedTopics: ['decoding-strategies', 'loss-and-cross-entropy'],
    architectureNodeId: 'logits',
    playgroundTab: 'prediction',
  },
  {
    id: 'decoding-strategies',
    moduleId: 'training-prediction',
    title: 'Greedy, Temperature, Top-K & Top-P',
    description:
      'Control the trade-off between predictable accuracy and creative variety when selecting the next token from probabilities.',
    difficulty: 'beginner',
    estimatedMinutes: 9,
    objective:
      'Explain how greedy decoding, temperature scaling, top-k filtering, and nucleus (top-p) sampling shape generated text.',
    simpleExplanation:
      'Once the model gives you a ranked list of candidate next words with percentages, *how* do you pick one? **Greedy decoding** always picks #1—safe, but sometimes repetitive. **Temperature** turns the dial between laser-focused (low) and wildly imaginative (high). **Top-K** keeps only the top K finalists. **Top-P** keeps the smallest group of top finalists whose probabilities add up to P% (like 90%).',
    realWorldExample:
      'For code generation or factual extraction, engineers often use low temperature (`0.0–0.2`) for determinism. For brainstorming stories or taglines, higher temperature (`0.7–1.0`) paired with top-p (`0.9–0.95`) adds natural diversity.',
    technicalExplanation: `Decoding transforms a probability vector $p$ into a single sampled token ID:

| Strategy | Rule | Effect |
| :--- | :--- | :--- |
| **Greedy** | $\\arg\\max_i z_i$ | Fully deterministic; prone to loops in long prose |
| **Temperature ($\\tau$)** | Scale logits $z_i / \\tau$ before softmax | $\\tau < 1$ sharpens peak; $\\tau > 1$ flattens distribution |
| **Top-K** | Keep only $K$ highest-probability tokens, renormalize | Cuts off long tail of absurd tokens |
| **Top-P (Nucleus)** | Keep smallest prefix summing to $\\ge P$, renormalize | Dynamically widens pool when uncertain, narrows when confident |`,
    levels: {
      beginner:
        'Low temperature makes the AI stick tightly to its top guess; higher temperature gives runner-up words more chance to be picked.',
      intermediate:
        'Temperature modifies logits before softmax. Top-K uses a fixed candidate count K, while Top-P adapts dynamically to how confident the distribution already is.',
      advanced:
        'In production sampling pipelines, filters compose in order: apply temperature scaling → optional repetition/frequency penalties → top-k truncation → top-p nucleus truncation → renormalize → draw via multinomial random sampling.',
    },
    pipeline: [
      { label: 'Raw Logits', detail: 'z₁ … z_|V|' },
      { label: 'Temperature (÷τ)', detail: 'Sharpen or flatten' },
      { label: 'Top-K / Top-P Filter', detail: 'Prune unlikely tail' },
      { label: 'Renormalize & Sample', detail: 'Pick next token ID' },
    ],
    lowLevelDesign:
      'z = logits / tau\nprobs = softmax(z)\ncandidates = filter_top_p(filter_top_k(probs, k), p)\nnext_id = weighted_random_choice(renormalize(candidates))',
    prerequisites: ['logits-softmax-probabilities'],
    relatedTopics: ['autoregressive-generation', 'logits-softmax-probabilities'],
    architectureNodeId: 'temperature',
    playgroundTab: 'prediction',
  },
  {
    id: 'pretraining-sft-alignment',
    moduleId: 'training-prediction',
    title: 'Pretraining, SFT & Preference Alignment',
    description:
      'Walk through the three-stage lifecycle that transforms random weights into a helpful, instruction-following assistant.',
    difficulty: 'intermediate',
    estimatedMinutes: 12,
    objective:
      'Distinguish pretraining, supervised fine-tuning (SFT), and preference alignment (such as RLHF/DPO) by data, goal, and resulting behavior.',
    simpleExplanation:
      'Training a modern assistant is like educating a doctor. First comes **Pretraining** (reading an enormous library of books and websites to absorb language and world knowledge). Next comes **SFT** (shadowing skilled mentors to learn *how* to answer questions helpfully). Finally comes **Preference Alignment** (getting feedback on which answers humans actually prefer—clear, safe, honest—over unhelpful or fabricated ones).',
    realWorldExample:
      'A purely pretrained base model prompted with `"What is gravity?"` might just keep writing quiz questions instead of answering! After SFT and alignment, it cleanly responds as a helpful assistant.',
    technicalExplanation: `The modern LLM training pipeline spans distinct stages:

1. **Data Collection & Preprocessing**: Deduplication, quality filtering, toxicity/PII screening, and tokenization across large text/code corpora.
2. **Pretraining (Self-Supervised)**: Billions of tokens optimized with next-token cross-entropy loss across distributed GPU clusters. Creates a capable **base model**.
3. **Supervised Fine-Tuning (SFT)**: Fine-tunes on curated \`(instruction, ideal response)\` pairs using the same next-token loss (typically masked to compute loss only on assistant tokens).
4. **Preference Alignment**: Uses human or AI preference pairs \`(prompt, chosen, rejected)\` via methods like **RLHF (PPO)** or **DPO (Direct Preference Optimization)** to increase probability of preferred answers.
5. **Evaluation & Deployment**: Benchmarked on reasoning, coding, safety, and hallucination suites before quantization and serving.`,
    levels: {
      beginner:
        'Pretraining teaches language and knowledge. Fine-tuning teaches how to chat and follow instructions. Alignment teaches helpfulness and safety.',
      intermediate:
        'Pretraining consumes the vast majority of compute. SFT and preference alignment use much smaller, higher-quality datasets to steer the base model’s raw capabilities into assistant behavior.',
      advanced:
        'DPO optimizes a closed-form objective derived from the KL-constrained reward maximization problem of RLHF, eliminating the need to train and serve a separate reward model and PPO critic network during alignment.',
    },
    pipeline: [
      { label: 'Curated Corpus', detail: 'Cleaned & tokenized text' },
      { label: 'Pretraining', detail: 'Next-token prediction (base model)' },
      { label: 'SFT', detail: 'Instruction-response pairs' },
      { label: 'Alignment', detail: 'RLHF / DPO preference tuning' },
      { label: 'Eval & Deploy', detail: 'Safety checks & serving' },
    ],
    lowLevelDesign:
      'Base Weights θ₀ → Pretrain(large corpus) → θ_base → SFT(dialog pairs) → θ_sft → Align(chosen vs rejected) → θ_chat',
    prerequisites: ['backpropagation-and-optimizers'],
    relatedTopics: ['loss-and-cross-entropy', 'backpropagation-and-optimizers'],
    architectureNodeId: 'pretraining',
  },
];
