import type { QuizQuestion, QuizDifficulty, QuizQuestionType, ClockTime } from '../types/index';

let lastGeneratedTime: ClockTime | null = null;

// 6.1 题目生成
export function generateQuestion(difficulty: QuizDifficulty, type: QuizQuestionType = 'read-to-set'): QuizQuestion {
  let question: QuizQuestion;
  let attempts = 0;
  do {
    let minutes: number;
    switch (difficulty) {
      case 'hour':
        minutes = 0;
        break;
      case 'five-minutes':
        minutes = Math.floor(Math.random() * 12) * 5;
        break;
      case 'any':
      default:
        minutes = Math.floor(Math.random() * 60);
        break;
    }
    const hours = Math.floor(Math.random() * 12);
    const targetTime: ClockTime = { hours, minutes, seconds: 0 };
    question = {
      id: crypto.randomUUID(),
      type,
      targetTime,
      difficulty,
    };
    attempts++;
  } while (
    attempts < 10 &&
    lastGeneratedTime !== null &&
    question!.targetTime.hours === lastGeneratedTime.hours &&
    question!.targetTime.minutes === lastGeneratedTime.minutes
  );
  lastGeneratedTime = question!.targetTime;
  return question!;
}

// 6.2 答案验证（±1分钟容差）
export function validateAnswer(target: ClockTime, answered: ClockTime): boolean {
  const t = target.hours * 60 + target.minutes;
  const a = answered.hours * 60 + answered.minutes;
  const diff = Math.abs(t - a);
  return diff <= 1 || diff >= 719;
}

// 6.3 重置防重复状态
export function resetLastGenerated(): void {
  lastGeneratedTime = null;
}
