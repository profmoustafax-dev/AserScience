import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ArchetypeId,
  ArchetypeProgress,
  DailyPlanData,
  RescueId,
  SealedExamSubmission,
} from '../types/science';

export interface ActiveScreenContext {
  currentScreen: string;
  currentArchetypeId: ArchetypeId | null;
  currentArchetypeTitle: string | null;
  currentAudioScript: string;
  visibleControls: string[];
  isSealedExam: boolean;
}

interface AserStoreState {
  progress: Record<string, ArchetypeProgress>;
  completedRescues: Record<string, boolean>;
  recentTraps: string[];
  sealedSubmissions: SealedExamSubmission[];
  playbackRate: 1 | 1.15 | 1.25 | 1.5;
  dailyPlan: DailyPlanData | null;
  screenContext: ActiveScreenContext;

  markBriefingDone: (id: ArchetypeId) => void;
  recordAttempt: (params: {
    archetypeId: ArchetypeId;
    earnedRatio: number; // 0..1
    markWeight: number;
    trapNote?: string;
    questionIndex?: number;
    rescueId: RescueId;
  }) => { triggeredCircuitBreaker: boolean };
  clearSuspendedCheckpoint: (id: ArchetypeId) => void;
  markRescueCompleted: (rescueId: RescueId) => void;
  saveSealedSubmission: (sub: SealedExamSubmission) => void;
  setPlaybackRate: (rate: 1 | 1.15 | 1.25 | 1.5) => void;
  setDailyPlan: (plan: DailyPlanData) => void;
  setScreenContext: (ctx: Partial<ActiveScreenContext>) => void;
  resetAllProgress: () => void;
}

const DEFAULT_PROGRESS: ArchetypeProgress = {
  briefingCompleted: false,
  attempts: 0,
  correctCount: 0,
  consecutiveMisses: 0,
  bestScoreRatio: 0,
  securedMarks: 0,
  suspendedCheckpoint: null,
};

export const useAserStore = create<AserStoreState>()(
  persist(
    (set, get) => ({
      progress: {},
      completedRescues: {},
      recentTraps: [],
      sealedSubmissions: [],
      playbackRate: 1.15,
      dailyPlan: null,
      screenContext: {
        currentScreen: 'home',
        currentArchetypeId: null,
        currentArchetypeTitle: null,
        currentAudioScript: '',
        visibleControls: ['Start Mission', 'Ask Tutor', 'My Plan', 'Archetypes', 'Mirror Exams'],
        isSealedExam: false,
      },

      markBriefingDone: (id) =>
        set((state) => {
          const prev = state.progress[id] ?? { ...DEFAULT_PROGRESS };
          return {
            progress: {
              ...state.progress,
              [id]: {
                ...prev,
                briefingCompleted: true,
                lastPracticedAt: Date.now(),
              },
            },
          };
        }),

      recordAttempt: ({ archetypeId, earnedRatio, markWeight, trapNote, questionIndex = 0, rescueId }) => {
        const state = get();
        const prev = state.progress[archetypeId] ?? { ...DEFAULT_PROGRESS };
        const isPass = earnedRatio >= 0.75;
        const nextConsecutiveMisses = isPass ? 0 : prev.consecutiveMisses + 1;
        const triggeredCircuitBreaker = !isPass && nextConsecutiveMisses >= 2;

        const nextBestRatio = Math.max(prev.bestScoreRatio, earnedRatio);
        const nextSecured = Math.round(nextBestRatio * markWeight * 2) / 2;

        const nextTraps =
          !isPass && trapNote
            ? [trapNote, ...state.recentTraps.filter((t) => t !== trapNote)].slice(0, 8)
            : state.recentTraps;

        set({
          progress: {
            ...state.progress,
            [archetypeId]: {
              ...prev,
              attempts: prev.attempts + 1,
              correctCount: prev.correctCount + (isPass ? 1 : 0),
              consecutiveMisses: triggeredCircuitBreaker ? 0 : nextConsecutiveMisses,
              bestScoreRatio: nextBestRatio,
              securedMarks: Math.min(markWeight, nextSecured),
              lastPracticedAt: Date.now(),
              suspendedCheckpoint: triggeredCircuitBreaker
                ? { archetypeId, questionIndex, rescueId }
                : prev.suspendedCheckpoint,
            },
          },
          recentTraps: nextTraps,
        });

        return { triggeredCircuitBreaker };
      },

      clearSuspendedCheckpoint: (id) =>
        set((state) => {
          const prev = state.progress[id];
          if (!prev) return state;
          return {
            progress: {
              ...state.progress,
              [id]: {
                ...prev,
                consecutiveMisses: 0,
                suspendedCheckpoint: null,
              },
            },
          };
        }),

      markRescueCompleted: (rescueId) =>
        set((state) => ({
          completedRescues: {
            ...state.completedRescues,
            [rescueId]: true,
          },
        })),

      saveSealedSubmission: (sub) =>
        set((state) => ({
          sealedSubmissions: [sub, ...state.sealedSubmissions].slice(0, 20),
        })),

      setPlaybackRate: (rate) => set({ playbackRate: rate }),

      setDailyPlan: (plan) => set({ dailyPlan: plan }),

      setScreenContext: (ctx) =>
        set((state) => ({
          screenContext: { ...state.screenContext, ...ctx },
        })),

      resetAllProgress: () =>
        set({
          progress: {},
          completedRescues: {},
          recentTraps: [],
          sealedSubmissions: [],
          dailyPlan: null,
        }),
    }),
    {
      name: 'aser-science-prep3-v1',
      partialize: (state) => ({
        progress: state.progress,
        completedRescues: state.completedRescues,
        recentTraps: state.recentTraps,
        sealedSubmissions: state.sealedSubmissions,
        playbackRate: state.playbackRate,
        dailyPlan: state.dailyPlan,
      }),
    },
  ),
);
