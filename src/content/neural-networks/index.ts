import { LearningTopic } from '@/types/learning';

export const neuralNetworkTopics: LearningTopic[] = [
  {
    id: 'tensors-and-forward-pass',
    moduleId: 'neural-networks',
    title: 'Tensors & Forward Propagation',
    description:
      'Understand multi-dimensional arrays (tensors) and how data flows forward through matrix multiplications and nonlinear activations.',
    difficulty: 'beginner',
    estimatedMinutes: 10,
    objective:
      'Describe what a tensor shape means in an LLM and trace a forward pass through linear layers and activation functions.',
    simpleExplanation:
      'A tensor is just a neat container of numbers: a single number is a 0D scalar, a list is a 1D vector, a spreadsheet table is a 2D matrix, and a stack of tables is a 3D tensor. Forward propagation is an assembly line where an input tensor passes through stations (layers) that multiply, add bias, and reshape the numbers until a prediction comes out the other end.',
    realWorldExample:
      'A batch of 4 sentences, each 12 tokens long, with 768 numbers per token is simply a 3D tensor of shape `[4, 12, 768]`—meaning 36,864 floating-point numbers traveling together through the GPU.',
    technicalExplanation: `Every neural network layer transforms tensors with two ingredients:
1. **Linear transformation**: $\\mathbf{y} = \\mathbf{x}W + \\mathbf{b}$ (mixes features via learned weights $W$).
2. **Nonlinearity (activation function)**: Applies a curved element-wise function like **ReLU**, **GELU**, or **SiLU/SwiGLU** so stacked layers can represent complex functions instead of collapsing into a single linear matrix!

Common tensor shapes inside a Transformer:
- Token IDs: \`[batch_size, seq_len]\`
- Hidden states: \`[batch_size, seq_len, d_model]\`
- Attention scores: \`[batch_size, num_heads, seq_len, seq_len]\`
- Output logits: \`[batch_size, seq_len, vocab_size]\``,
    levels: {
      beginner:
        'Tensors are organized grids of numbers. Forward propagation pushes those numbers through layers of math to produce an output prediction.',
      intermediate:
        'Without nonlinear activation functions between linear layers, a 100-layer network would mathematically collapse into a single matrix multiply. Modern LLMs heavily use smooth activations like GELU and gated variants like SwiGLU.',
      advanced:
        'Tracking tensor shapes (especially with broadcasting and matrix transposes) is the single best debugging skill in deep learning. For memory efficiency during training and inference, LLMs store activations and weights in lower-precision formats like BF16 or FP16 (and quantized INT8/FP8/INT4 during inference).',
    },
    pipeline: [
      { label: 'Input Tensor X', detail: 'Shape [B, T, d_in]' },
      { label: 'Linear Layer', detail: 'Matrix multiply XW + b' },
      { label: 'Activation', detail: 'GELU / SiLU / ReLU nonlinearity' },
      { label: 'Output Tensor Y', detail: 'Shape [B, T, d_out]' },
    ],
    lowLevelDesign:
      'Linear(x): return matmul(x, W) + b\nMLP(x): h = gelu(Linear_1(x)); return Linear_2(h)',
    formula: {
      title: 'Single Dense Neural Layer',
      latex: '\\mathbf{y} = \\sigma(\\mathbf{x}W + \\mathbf{b})',
      symbols: [
        { symbol: '\\mathbf{x}', meaning: 'Input vector or batch matrix' },
        { symbol: 'W', meaning: 'Learnable weight matrix' },
        { symbol: '\\mathbf{b}', meaning: 'Learnable bias vector' },
        { symbol: '\\sigma', meaning: 'Nonlinear activation function (e.g., GELU, ReLU)' },
      ],
    },
    codeExample: {
      title: 'Tiny Forward Pass Without Frameworks',
      language: 'python',
      code: `import math

def gelu(x: float) -> float:
    # Smooth activation commonly used in Transformers
    return 0.5 * x * (1.0 + math.tanh(math.sqrt(2.0 / math.pi) * (x + 0.044715 * x**3)))

def linear_layer(x: list[float], W: list[list[float]], b: list[float]) -> list[float]:
    return [
        sum(x_i * w_ij for x_i, w_ij in zip(x, row)) + b_j
        for row, b_j in zip(W, b)
    ]

x = [0.5, -1.2]
W = [[0.8, 0.3], [-0.4, 0.9]]
b = [0.1, 0.0]
hidden = [gelu(v) for v in linear_layer(x, W, b)]`,
      lineNotes: [
        { line: '3-5', note: 'Approximate GELU activation smoothly damps negative values rather than hard-clamping at zero.' },
        { line: '7-11', note: 'Each output neuron computes a weighted sum of inputs plus a bias term.' },
      ],
    },
    prerequisites: ['embeddings-and-vectors'],
    relatedTopics: ['loss-and-cross-entropy', 'ffn-residuals-layernorm'],
    architectureNodeId: 'forward-prop',
  },
  {
    id: 'loss-and-cross-entropy',
    moduleId: 'neural-networks',
    title: 'Loss Calculation & Cross-Entropy',
    description:
      'Learn how an LLM measures how wrong its prediction is using Cross-Entropy loss and perplexity.',
    difficulty: 'intermediate',
    estimatedMinutes: 10,
    objective:
      'Compute cross-entropy loss for a next-token prediction and explain why confident wrong answers are heavily penalized.',
    simpleExplanation:
      'Imagine taking a multiple-choice quiz where you do not just pick an answer—you assign percentages to each option. If the right answer is **Paris** and you bet 95% on Paris, your penalty (loss) is tiny. If you bet 1% on Paris and 99% on banana, your penalty is massive. **Cross-entropy loss** is the grading formula that rewards confidence on the right answer and sharply penalizes confident mistakes.',
    realWorldExample:
      'For the true next token `"Paris"`: assigning probability `0.90` gives loss $-\\ln(0.90) \\approx 0.105$ (great). Assigning `0.05` gives loss $-\\ln(0.05) \\approx 2.996$ (very bad). Lower loss means better prediction.',
    technicalExplanation: `During LLM pretraining, the model predicts a probability distribution $p$ over vocabulary $V$ at every position $t$. The true next token $y_t$ is known from the training text itself (self-supervised learning).

**Cross-entropy loss** equals the negative log-probability assigned to the true next token, averaged across all $T$ tokens in the batch. Taking the exponential of average cross-entropy yields **Perplexity** ($\\text{PPL} = e^{\\mathcal{L}}$), which intuitively measures how many equally likely options the model is "choosing between" at each step.`,
    levels: {
      beginner:
        'Loss is a single score measuring how surprised the model was by the true next word. Lower loss means better predictions.',
      intermediate:
        'Cross-entropy takes -log(probability of the correct token). Because -log grows rapidly near zero, confidently wrong predictions create strong error signals for training.',
      advanced:
        'In practice, cross-entropy is computed directly from raw logits using the log-sum-exp trick (`F.cross_entropy`) to guarantee numerical stability and avoid floating-point overflow/underflow during exponentiation.',
    },
    pipeline: [
      { label: 'Predicted Probabilities', detail: 'Softmax distribution over vocab' },
      { label: 'True Next Token yₜ', detail: 'Ground truth shifted by +1' },
      { label: 'Negative Log Prob', detail: 'Lₜ = -log(p(yₜ))' },
      { label: 'Average Loss', detail: 'Single scalar for backprop' },
    ],
    lowLevelDesign:
      'logits = model(tokens[:-1])      // [B, T, V]\ntargets = tokens[1:]             // [B, T]\nloss = mean(-log_softmax(logits)[range, targets])',
    formula: {
      title: 'Average Cross-Entropy Loss for Next-Token Prediction',
      latex: '\\mathcal{L} = -\\frac{1}{T} \\sum_{t=1}^{T} \\log P_\\theta(y_t \\mid x_1, \\dots, x_t)',
      symbols: [
        { symbol: '\\mathcal{L}', meaning: 'Average scalar loss across the sequence' },
        { symbol: 'T', meaning: 'Number of predicted token positions' },
        { symbol: 'y_t', meaning: 'The actual next token from the training text' },
        { symbol: 'P_\\theta(y_t \\mid \\dots)', meaning: 'Probability assigned by the model to the true token' },
      ],
      explanation:
        'If the model assigns probability 1.0 to every true token, loss is 0.0. As probability approaches 0, loss approaches infinity.',
    },
    codeExample: {
      title: 'Cross-Entropy Loss Intuition',
      language: 'python',
      code: `import math

def cross_entropy(probs: list[float], target_idx: int) -> float:
    eps = 1e-12  # avoid log(0)
    return -math.log(max(probs[target_idx], eps))

print("Confident right (0.92):", round(cross_entropy([0.92, 0.05, 0.03], 0), 3))  # 0.083
print("Unsure          (0.34):", round(cross_entropy([0.34, 0.33, 0.33], 0), 3))  # 1.079
print("Confident wrong (0.02):", round(cross_entropy([0.02, 0.88, 0.10], 0), 3))  # 3.912`,
      lineNotes: [
        { line: '4-5', note: 'Clamping with eps prevents math domain error if probability is zero.' },
        { line: '7-9', note: 'Notice how sharply loss jumps when probability on the true token drops.' },
      ],
    },
    prerequisites: ['tensors-and-forward-pass'],
    relatedTopics: ['backpropagation-and-optimizers', 'logits-softmax-probabilities'],
    architectureNodeId: 'cross-entropy',
  },
  {
    id: 'backpropagation-and-optimizers',
    moduleId: 'neural-networks',
    title: 'Backpropagation, Gradient Descent & AdamW',
    description:
      'See how neural networks actually learn by flowing error signals backward and updating billions of weights with AdamW.',
    difficulty: 'advanced',
    estimatedMinutes: 12,
    objective:
      'Explain the chain rule behind backpropagation, the role of learning rate in gradient descent, and why AdamW dominates LLM training.',
    simpleExplanation:
      'Imagine rolling a marble down a foggy mountain valley trying to reach the lowest point (lowest loss). You cannot see the whole landscape, so you feel which direction slopes downhill beneath your feet (**gradient**) and take a controlled step (**learning rate**). **Backpropagation** is simply the bookkeeping method that tells every single one of billions of weights which direction nudges the loss downward.',
    realWorldExample:
      'If a model predicts `"London"` instead of `"Delhi"` as the capital of India, backpropagation traces blame backward through the output layer, Transformer blocks, and embeddings, nudging weights slightly so `"Delhi"` scores higher next time.',
    technicalExplanation: `Training consists of repeating a four-step loop over millions of batches:

1. **Forward pass**: Compute predictions and scalar loss $\\mathcal{L}$.
2. **Backward pass (Backpropagation)**: Apply the calculus chain rule in reverse mode automatic differentiation to compute gradients $g = \\nabla_\\theta \\mathcal{L}$ for every parameter.
3. **Optimizer step**: Update parameters using the gradients.
   - **Vanilla SGD**: $\\theta \\leftarrow \\theta - \\eta g$
   - **AdamW**: Maintains per-parameter moving averages of the gradient (**momentum**, $m_t$) and squared gradient (**adaptive scale**, $v_t$), plus **decoupled weight decay** ($\\lambda \\theta$) to regularize large weights without distorting adaptive step sizes.
4. **Zero gradients**: Clear buffers before the next batch.`,
    levels: {
      beginner:
        'Backpropagation figures out how each weight contributed to a mistake. Gradient descent gently adjusts those weights to reduce future mistakes.',
      intermediate:
        'Gradients point uphill; subtracting a small fraction (learning rate) walks downhill. AdamW improves on basic SGD by using momentum and giving each parameter its own adapted step size.',
      advanced:
        'Reverse-mode autodiff computes exact partial derivatives for all parameters in roughly ~2x the cost of a forward pass. AdamW stores two extra FP32 states ($m_t, v_t$) per parameter—explaining why optimizer state memory dominates LLM training VRAM requirements.',
    },
    pipeline: [
      { label: 'Scalar Loss L', detail: 'Error from forward pass' },
      { label: 'Backpropagation', detail: 'Chain rule computes dL/dθ' },
      { label: 'AdamW Moments', detail: 'Update mₜ (mean) & vₜ (variance)' },
      { label: 'Weight Update', detail: 'Step downhill + weight decay' },
    ],
    lowLevelDesign:
      'for batch in dataset:\n  loss = cross_entropy(model(batch.x), batch.y)\n  grads = autograd.backward(loss)\n  optimizer.step(params, grads, lr, weight_decay)\n  optimizer.zero_grad()',
    formula: {
      title: 'Gradient Descent Update Rule',
      latex: '\\theta_{t+1} = \\theta_t - \\eta \\, \\nabla_\\theta \\mathcal{L}(\\theta_t)',
      symbols: [
        { symbol: '\\theta_t', meaning: 'Model parameters at training step t' },
        { symbol: '\\eta', meaning: 'Learning rate (step size hyperparameter)' },
        { symbol: '\\nabla_\\theta \\mathcal{L}', meaning: 'Gradient vector of partial derivatives of loss w.r.t. θ' },
      ],
      explanation:
        'If η is too small, training crawls. If η is too large, updates overshoot the valley and diverge.',
    },
    codeExample: {
      title: 'One-Step Gradient Descent on a Parabola',
      language: 'python',
      code: `# Minimize f(w) = (w - 3)^2 -> exact minimum is w = 3
w = 10.0
lr = 0.2

for step in range(8):
    loss = (w - 3.0) ** 2
    grad = 2.0 * (w - 3.0)   # derivative dL/dw
    w = w - lr * grad        # step opposite the gradient
    print(f"step={step}  loss={loss:.4f}  w={w:.4f}")`,
      lineNotes: [
        { line: '6', note: 'Measures current error; target is 0.' },
        { line: '7', note: 'Positive gradient means w is too high; negative means too low.' },
        { line: '8', note: 'Subtracts lr * grad to walk steadily toward w = 3.0.' },
      ],
    },
    prerequisites: ['loss-and-cross-entropy'],
    relatedTopics: ['pretraining-sft-alignment', 'tensors-and-forward-pass'],
    architectureNodeId: 'adamw',
  },
];
