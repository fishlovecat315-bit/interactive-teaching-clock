import { create } from 'zustand';
import type {
  QuizQuestion,
  QuizSession,
  QuizAttempt,
  QuizDifficulty,
  ClockTime,
  PersistedQuizHistory,
} from '../types/index';
import { generateQuestion, validateAnswer } from '../lib/quizGenerator';
import { persistQuizHistory, hydrateQuizHistory } from '../lib/storage';

interface QuizStore {
  currentQuestion: QuizQuestion | null;
  currentSession: QuizSession | null;
  wrongCount: number;
  showHint: boolean;
  history: PersistedQuizHistory;
  // Actions
  startSession: (difficulty: QuizDifficulty) => void;
  generateQuestion: () => void;
  submitAnswer: (answered: ClockTime) => boolean;
  nextQuestion: () => void;
  endSession: () => void;
  persistHistory: () => void;
}

function newSession(): QuizSession {
  return {
    sessionId: crypto.randomUUID(),
    startedAt: Date.now(),
    questions: [],
    totalCorrect: 0,
    totalAttempts: 0,
  };
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  currentQuestion: null,
  currentSession: null,
  wrongCount: 0,
  showHint: false,
  history: hydrateQuizHistory() ?? { sessions: [], lastUpdated: Date.now() },

  startSession: (difficulty) => {
    const session = newSession();
    const question = generateQuestion(difficulty);
    set({ currentSession: session, currentQuestion: question, wrongCount: 0, showHint: false });
  },

  generateQuestion: () => {
    const { currentSession } = get();
    if (!currentSession) return;
    const difficulty = get().currentQuestion?.difficulty ?? 'any';
    const question = generateQuestion(difficulty);
    set({ currentQuestion: question, wrongCount: 0, showHint: false });
  },

  submitAnswer: (answered) => {
    const { currentQuestion, currentSession, wrongCount } = get();
    if (!currentQuestion || !currentSession) return false;

    const isCorrect = validateAnswer(currentQuestion.targetTime, answered);
    const newWrongCount = isCorrect ? 0 : wrongCount + 1;
    const showHint = newWrongCount >= 2;

    const attempt: QuizAttempt = {
      questionId: currentQuestion.id,
      targetTime: currentQuestion.targetTime,
      answeredTime: answered,
      isCorrect,
      attemptCount: newWrongCount,
      timestamp: Date.now(),
    };

    const updatedSession: QuizSession = {
      ...currentSession,
      questions: [...currentSession.questions, attempt],
      totalCorrect: currentSession.totalCorrect + (isCorrect ? 1 : 0),
      totalAttempts: currentSession.totalAttempts + 1,
    };

    set({ currentSession: updatedSession, wrongCount: newWrongCount, showHint });
    return isCorrect;
  },

  nextQuestion: () => {
    const { currentQuestion } = get();
    if (!currentQuestion) return;
    const question = generateQuestion(currentQuestion.difficulty);
    set({ currentQuestion: question, wrongCount: 0, showHint: false });
  },

  endSession: () => {
    const { currentSession, history } = get();
    if (!currentSession) return;
    const updatedHistory: PersistedQuizHistory = {
      sessions: [...history.sessions, currentSession],
      lastUpdated: Date.now(),
    };
    set({ currentSession: null, currentQuestion: null, wrongCount: 0, showHint: false, history: updatedHistory });
    persistQuizHistory(updatedHistory);
  },

  persistHistory: () => {
    persistQuizHistory(get().history);
  },
}));
