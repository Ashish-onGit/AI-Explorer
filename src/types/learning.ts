export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type AccentColor =
  | 'purple'
  | 'cyan'
  | 'green'
  | 'orange'
  | 'pink'
  | 'blue'
  | 'yellow';

export interface FlowStep {
  label: string;
  detail?: string;
}

export interface FormulaBlockData {
  title?: string;
  latex: string;
  symbols: { symbol: string; meaning: string }[];
  explanation?: string;
}

export interface CodeBlockData {
  title: string;
  language: 'python' | 'typescript' | 'javascript' | 'json';
  code: string;
  explanation?: string;
  lineNotes?: { line: string; note: string }[];
}

export interface ProgressiveExplanation {
  beginner: string;
  intermediate: string;
  advanced: string;
}

export interface LessonSection {
  id: string;
  title: string;
  type:
    | 'markdown'
    | 'callout'
    | 'pipeline'
    | 'formula'
    | 'code'
    | 'levels'
    | 'comparison';
  content?: string;
  variant?: 'info' | 'analogy' | 'warning' | 'tip';
  steps?: FlowStep[];
  formula?: FormulaBlockData;
  codeBlock?: CodeBlockData;
  levels?: ProgressiveExplanation;
  comparisonRows?: { aspect: string; left: string; right: string }[];
  comparisonHeaders?: [string, string];
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningTopic {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  objective: string;
  simpleExplanation: string;
  realWorldExample: string;
  technicalExplanation: string;
  levels: ProgressiveExplanation;
  pipeline: FlowStep[];
  lowLevelDesign: string;
  formula?: FormulaBlockData;
  codeExample?: CodeBlockData;
  callout?: {
    title: string;
    variant: 'info' | 'analogy' | 'warning' | 'tip';
    content: string;
  };
  extraSections?: LessonSection[];
  prerequisites: string[];
  relatedTopics: string[];
  architectureNodeId?: string;
  playgroundTab?: 'tokenization' | 'embeddings' | 'attention' | 'prediction' | 'generation' | 'streaming';
}

export interface LearningModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  color: AccentColor;
  estimatedMinutes: number;
  topicIds: string[];
  category: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: string;
  color: AccentColor;
  shortDefinition: string;
  simpleExplanation: string;
  technicalNote?: string;
  relatedTerms: string[];
  topicId: string;
  moduleId: string;
}
