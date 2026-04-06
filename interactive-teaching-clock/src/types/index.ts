// ─── 时间与角度 ───────────────────────────────────────────────
export interface ClockTime {
  hours: number;    // 0–11
  minutes: number;  // 0–59
  seconds: number;  // 0–59
}

export interface HandAngles {
  hourAngle: number;    // 度，0–360，从12点顺时针
  minuteAngle: number;  // 度，0–360
  secondAngle: number;  // 度，0–360
}

// ─── 教学模式 ─────────────────────────────────────────────────
export type TeachingMode = 'time' | 'angle' | 'fraction' | 'quiz' | 'stopwatch' | 'none';
export type ClockMode = 'manual' | 'realtime' | 'autoplay';

// ─── 样式与主题 ───────────────────────────────────────────────
export type ThemeId = 'bauhaus' | 'minimal' | 'roman' | 'vintage' | 'rolex';

export interface ClockTheme {
  id: ThemeId;
  name: string;
  dialBackground: string;
  outerRing: string;
  innerRing: string;
  hourHand: string;
  minuteHand: string;
  secondHand: string;
  numbers: string;
  tickMarks: string;
  accent: string;
  background: string;
  foreground: string;                // page text color for this theme
  numberStyle?: 'arabic' | 'roman';  // default arabic
}

export interface StyleConfig {
  themeId: ThemeId;
  customColors: Partial<Omit<ClockTheme, 'id' | 'name'>>;
  showNumbers: boolean;
  showSecondHand: boolean;
  tickWeight: 'thin' | 'thick';
  numberSize: number;
  hourFormat: '12' | '24';
  showDigitalDisplay: boolean;
}

// ─── 测验模式 ─────────────────────────────────────────────────
export type QuizDifficulty = 'hour' | 'five-minutes' | 'any';
export type QuizQuestionType = 'read-to-set' | 'see-to-read';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  targetTime: ClockTime;
  difficulty: QuizDifficulty;
}

export interface QuizAttempt {
  questionId: string;
  targetTime: ClockTime;
  answeredTime: ClockTime;
  isCorrect: boolean;
  attemptCount: number;
  timestamp: number;
}

export interface QuizSession {
  sessionId: string;
  startedAt: number;
  questions: QuizAttempt[];
  totalCorrect: number;
  totalAttempts: number;
}

// ─── 计时器模式 ───────────────────────────────────────────────
export type StopwatchState = 'idle' | 'running' | 'paused' | 'finished';
export type StopwatchMode = 'stopwatch' | 'countdown';

export interface StopwatchData {
  mode: StopwatchMode;
  state: StopwatchState;
  elapsedSeconds: number;
  targetSeconds: number;
  lastTickAt: number | null;
}

// ─── 持久化 ───────────────────────────────────────────────────
export interface PersistedQuizHistory {
  sessions: QuizSession[];
  lastUpdated: number;
}
