import { AccentColor } from './learning';

export type ArchitectureCategory =
  | 'root'
  | 'fundamentals'
  | 'input'
  | 'tokenization'
  | 'embeddings'
  | 'transformer'
  | 'prediction'
  | 'generation'
  | 'backend'
  | 'frontend'
  | 'advanced'
  | 'training';

export type FlowFilter =
  | 'all'
  | 'execution'
  | 'training'
  | 'rag'
  | 'frontend';

export interface ArchitectureNodeData {
  id: string;
  title: string;
  shortTitle?: string;
  description: string;
  category: ArchitectureCategory;
  level: number;
  parentId?: string;
  topicId?: string;
  moduleId?: string;
  childrenIds?: string[];
  relatedIds?: string[];
  flows: FlowFilter[];
  isGroupHeader?: boolean;
  keyTakeaway?: string;
  example?: string;
}

export interface ArchitectureEdgeSpec {
  id: string;
  source: string;
  target: string;
  label?: string;
  flows: FlowFilter[];
  dashed?: boolean;
}

export interface CategoryMeta {
  id: ArchitectureCategory;
  label: string;
  level: number;
  color: AccentColor;
  hex: string;
  bgTint: string;
  borderTint: string;
  description: string;
}
