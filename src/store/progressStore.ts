import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Difficulty } from '@/types/learning';

export interface QuizAttempt {
  score: number;
  total: number;
  answers: Record<string, number>;
  completedAt: string;
}

interface ProgressState {
  completedTopicIds: string[];
  quizAttempts: Record<string, QuizAttempt>;
  lastVisitedTopicId: string | null;
  lastVisitedModuleId: string | null;
  explanationLevel: Difficulty;

  toggleTopicComplete: (topicId: string) => void;
  markTopicComplete: (topicId: string) => void;
  recordQuizAnswer: (
    topicId: string,
    questionId: string,
    selectedIndex: number,
    isCorrect: boolean,
    totalQuestions: number,
  ) => void;
  resetQuiz: (topicId: string) => void;
  setLastVisited: (moduleId: string, topicId?: string) => void;
  setExplanationLevel: (level: Difficulty) => void;
  resetAllProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedTopicIds: [],
      quizAttempts: {},
      lastVisitedTopicId: null,
      lastVisitedModuleId: null,
      explanationLevel: 'beginner',

      toggleTopicComplete: (topicId) =>
        set((state) => {
          const exists = state.completedTopicIds.includes(topicId);
          return {
            completedTopicIds: exists
              ? state.completedTopicIds.filter((id) => id !== topicId)
              : [...state.completedTopicIds, topicId],
          };
        }),

      markTopicComplete: (topicId) =>
        set((state) =>
          state.completedTopicIds.includes(topicId)
            ? state
            : { completedTopicIds: [...state.completedTopicIds, topicId] },
        ),

      recordQuizAnswer: (topicId, questionId, selectedIndex, isCorrect, totalQuestions) =>
        set((state) => {
          const existing = state.quizAttempts[topicId] ?? {
            score: 0,
            total: totalQuestions,
            answers: {},
            completedAt: new Date().toISOString(),
          };
          const prevAnswer = existing.answers[questionId];
          const updatedAnswers = { ...existing.answers, [questionId]: selectedIndex };

          // Only increment if question was newly answered correctly
          let updatedScore = existing.score;
          if (prevAnswer === undefined && isCorrect) {
            updatedScore += 1;
          }

          return {
            quizAttempts: {
              ...state.quizAttempts,
              [topicId]: {
                score: Math.min(updatedScore, totalQuestions),
                total: totalQuestions,
                answers: updatedAnswers,
                completedAt: new Date().toISOString(),
              },
            },
          };
        }),

      resetQuiz: (topicId) =>
        set((state) => {
          const next = { ...state.quizAttempts };
          delete next[topicId];
          return { quizAttempts: next };
        }),

      setLastVisited: (moduleId, topicId) =>
        set((state) => ({
          lastVisitedModuleId: moduleId,
          lastVisitedTopicId: topicId ?? state.lastVisitedTopicId,
        })),

      setExplanationLevel: (level) => set({ explanationLevel: level }),

      resetAllProgress: () =>
        set({
          completedTopicIds: [],
          quizAttempts: {},
          lastVisitedTopicId: null,
          lastVisitedModuleId: null,
        }),
    }),
    {
      name: 'ai-explorer-progress-v1',
    },
  ),
);
