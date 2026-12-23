import { useMemo } from 'react';
import { useProgressStore } from '@/store/progressStore';
import { MODULES } from '@/data/modules';
import { getModuleProgress, getOverallProgress } from '@/utils/progressUtils';

export function useProgress() {
  const completedTopicIds = useProgressStore((s) => s.completedTopicIds);
  const quizAttempts = useProgressStore((s) => s.quizAttempts);
  const lastVisitedTopicId = useProgressStore((s) => s.lastVisitedTopicId);
  const lastVisitedModuleId = useProgressStore((s) => s.lastVisitedModuleId);
  const explanationLevel = useProgressStore((s) => s.explanationLevel);

  const toggleTopicComplete = useProgressStore((s) => s.toggleTopicComplete);
  const markTopicComplete = useProgressStore((s) => s.markTopicComplete);
  const recordQuizAnswer = useProgressStore((s) => s.recordQuizAnswer);
  const resetQuiz = useProgressStore((s) => s.resetQuiz);
  const setLastVisited = useProgressStore((s) => s.setLastVisited);
  const setExplanationLevel = useProgressStore((s) => s.setExplanationLevel);
  const resetAllProgress = useProgressStore((s) => s.resetAllProgress);

  const overall = useMemo(
    () => getOverallProgress(MODULES, completedTopicIds),
    [completedTopicIds],
  );

  const getModuleStats = (moduleId: string) => {
    const mod = MODULES.find((m) => m.id === moduleId);
    if (!mod) {
      return { totalTopics: 0, completedTopics: 0, percentage: 0, isCompleted: false };
    }
    return getModuleProgress(mod, completedTopicIds);
  };

  const isTopicComplete = (topicId: string) => completedTopicIds.includes(topicId);

  return {
    completedTopicIds,
    quizAttempts,
    lastVisitedTopicId,
    lastVisitedModuleId,
    explanationLevel,
    overall,
    getModuleStats,
    isTopicComplete,
    toggleTopicComplete,
    markTopicComplete,
    recordQuizAnswer,
    resetQuiz,
    setLastVisited,
    setExplanationLevel,
    resetAllProgress,
  };
}
