import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface InterviewQuestion {
  id: string;
  text: string;
  type?: string;
  role: string;
  difficulty: string;
}

export interface SessionResult {
  id: string;
  date: string;
  role: string;
  difficulty: string;
  overallScore: number;
  relevanceScore: number;
  fluencyScore: number;
  confidenceScore: number;
  engagementScore: number;
  keywords: string[];
  suggestions: string[];
  duration: number;
  questions?: {
    question: string;
    type: string;
    userAnswer: string;
    score: number;
    feedback: string;
    strengths: string;
    improvements: string;
  }[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface User {
  id: string;
  username: string;
  xp: number;
  level: number;
  streak: number;
}

interface InterviewState {
  user: User | null;
  currentRole: string;
  currentDifficulty: string;
  currentQuestionIndex: number;
  currentSessionId: string | null;
  questions: InterviewQuestion[];
  isRecording: boolean;
  sessionResults: SessionResult[];
  xp: number;
  level: number;
  streak: number;
  badges: Badge[];
  isOnline: boolean;
  expressionData: { confidence: number[]; engagement: number[] };
  
  setUser: (user: User | null) => void;
  setRole: (role: string) => void;
  setDifficulty: (difficulty: string) => void;
  setQuestions: (questions: InterviewQuestion[]) => void;
  setCurrentSessionId: (id: string | null) => void;
  nextQuestion: () => void;
  startRecording: () => void;
  stopRecording: () => void;
  addSessionResult: (result: SessionResult) => void;
  setSessionResults: (results: SessionResult[]) => void;
  addXp: (amount: number) => void;
  setBadges: (badges: Badge[]) => void;
  unlockBadge: (badgeId: string) => void;
  setOnlineStatus: (status: boolean) => void;
  addExpressionData: (confidence: number, engagement: number) => void;
  resetExpressionData: () => void;
  reset: () => void;
}

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set) => ({
      user: null,
      currentRole: "",
      currentDifficulty: "intermediate",
      currentQuestionIndex: 0,
      currentSessionId: null,
      questions: [],
      isRecording: false,
      sessionResults: [],
      xp: 0,
      level: 1,
      streak: 0,
      badges: [],
      isOnline: true,
      expressionData: { confidence: [], engagement: [] },

      setUser: (user) => set({ 
        user, 
        xp: user?.xp || 0, 
        level: user?.level || 1, 
        streak: user?.streak || 0 
      }),
      setRole: (role) => set({ currentRole: role }),
      setDifficulty: (difficulty) => set({ currentDifficulty: difficulty }),
      setQuestions: (questions) => set({ questions, currentQuestionIndex: 0 }),
      setCurrentSessionId: (id) => set({ currentSessionId: id }),
      nextQuestion: () => set((state) => ({ currentQuestionIndex: state.currentQuestionIndex + 1 })),
      startRecording: () => set({ isRecording: true }),
      stopRecording: () => set({ isRecording: false }),
      addSessionResult: (result) => set((state) => ({ sessionResults: [result, ...state.sessionResults] })),
      setSessionResults: (results) => set({ sessionResults: results }),
      addXp: (amount) =>
        set((state) => {
          const newXp = state.xp + amount;
          const newLevel = Math.floor(newXp / 500) + 1;
          return { xp: newXp, level: newLevel };
        }),
      setBadges: (badges) => set({ badges }),
      unlockBadge: (badgeId) =>
        set((state) => ({
          badges: state.badges.map((b) =>
            b.id === badgeId ? { ...b, unlocked: true, unlockedAt: new Date().toISOString() } : b
          ),
        })),
      setOnlineStatus: (status) => set({ isOnline: status }),
      addExpressionData: (confidence, engagement) =>
        set((state) => ({
          expressionData: {
            confidence: [...state.expressionData.confidence, confidence],
            engagement: [...state.expressionData.engagement, engagement],
          },
        })),
      resetExpressionData: () => set({ expressionData: { confidence: [], engagement: [] } }),
      reset: () => set({
        currentRole: "",
        currentDifficulty: "intermediate",
        currentQuestionIndex: 0,
        currentSessionId: null,
        questions: [],
        isRecording: false,
        expressionData: { confidence: [], engagement: [] },
      }),
    }),
    {
      name: "interview-storage",
      partialize: (state) => ({
        user: state.user,
        sessionResults: state.sessionResults,
        xp: state.xp,
        level: state.level,
        streak: state.streak,
        badges: state.badges,
      }),
    }
  )
);
