import { LearningTopic } from '@/types/learning';
import { fundamentalsTopics } from '@/content/fundamentals';
import { tokenizationTopics } from '@/content/tokenization';
import { neuralNetworkTopics } from '@/content/neural-networks';
import { transformerTopics } from '@/content/transformers';
import { trainingPredictionTopics } from '@/content/training-prediction';
import { inferenceTopics } from '@/content/inference';
import { ragTopics } from '@/content/rag';
import { fullStackTopics } from '@/content/full-stack-ai';

export const TOPICS: LearningTopic[] = [
  ...fundamentalsTopics,
  ...tokenizationTopics,
  ...neuralNetworkTopics,
  ...transformerTopics,
  ...trainingPredictionTopics,
  ...inferenceTopics,
  ...ragTopics,
  ...fullStackTopics,
];

export function getTopicById(id: string): LearningTopic | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function getTopicsByModule(moduleId: string): LearningTopic[] {
  return TOPICS.filter((t) => t.moduleId === moduleId);
}

export function getAdjacentTopics(topicId: string): {
  prev?: LearningTopic;
  next?: LearningTopic;
} {
  const index = TOPICS.findIndex((t) => t.id === topicId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? TOPICS[index - 1] : undefined,
    next: index < TOPICS.length - 1 ? TOPICS[index + 1] : undefined,
  };
}
