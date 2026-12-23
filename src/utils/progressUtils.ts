import { LearningModule } from '@/types/learning';

export interface ModuleProgressStats {
  totalTopics: number;
  completedTopics: number;
  percentage: number;
  isCompleted: boolean;
}

export function getModuleProgress(
  module: LearningModule,
  completedTopicIds: string[],
): ModuleProgressStats {
  const totalTopics = module.topicIds.length;
  if (totalTopics === 0) {
    return { totalTopics: 0, completedTopics: 0, percentage: 0, isCompleted: false };
  }
  const completedSet = new Set(completedTopicIds);
  const completedTopics = module.topicIds.filter((id) => completedSet.has(id)).length;
  const percentage = Math.round((completedTopics / totalTopics) * 100);
  return {
    totalTopics,
    completedTopics,
    percentage,
    isCompleted: completedTopics === totalTopics,
  };
}

export function getOverallProgress(
  modules: LearningModule[],
  completedTopicIds: string[],
) {
  const totalModules = modules.length;
  const completedSet = new Set(completedTopicIds);

  const totalTopics = modules.reduce((acc, m) => acc + m.topicIds.length, 0);
  const completedTopics = modules.reduce(
    (acc, m) => acc + m.topicIds.filter((id) => completedSet.has(id)).length,
    0,
  );
  const completedModules = modules.filter(
    (m) => m.topicIds.length > 0 && m.topicIds.every((id) => completedSet.has(id)),
  ).length;

  const topicPercentage =
    totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 1000) / 10;
  const modulePercentage =
    totalModules === 0 ? 0 : Math.round((completedModules / totalModules) * 1000) / 10;

  return {
    totalModules,
    completedModules,
    totalTopics,
    completedTopics,
    topicPercentage,
    modulePercentage,
  };
}
