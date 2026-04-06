'use client';
import { useEffect, useState, useCallback } from 'react';
import { useQuizStore } from '../../stores/quizStore';
import { useUIStore } from '../../stores/uiStore';
import type { ClockTime, QuizDifficulty } from '../../types/index';

type InputStep = 'hours' | 'minutes';
type Feedback = 'correct' | 'wrong' | null;

// ── Numeric Keyboard ──────────────────────────────────────────
interface NumericKeyboardProps {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  onConfirm: () => void;
}

function NumericKeyboard({ onDigit, onBackspace, onConfirm }: NumericKeyboardProps) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', '✓'];
  return (
    <div className="grid grid-cols-3 gap-2 mt-3">
      {keys.map((k) => {
        const isBackspace = k === '←';
        const isConfirm = k === '✓';
        return (
          <button
            key={k}
            onClick={() => {
              if (isBackspace) onBackspace();
              else if (isConfirm) onConfirm();
              else onDigit(k);
            }}
            className={`
              h-11 rounded-lg text-lg font-bold transition-colors
              ${isConfirm ? 'bg-green-500 hover:bg-green-400 text-white' : ''}
              ${isBackspace ? 'bg-red-400/80 hover:bg-red-400 text-white' : ''}
              ${!isConfirm && !isBackspace ? 'bg-white/20 hover:bg-white/30' : ''}
            `}
          >
            {k}
          </button>
        );
      })}
    </div>
  );
}

// ── QuizMode ──────────────────────────────────────────────────
export default function QuizMode() {
  const locale = useUIStore((s) => s.locale);
  const { currentQuestion, currentSession, wrongCount, showHint, startSession, submitAnswer, nextQuestion } =
    useQuizStore();

  const [inputHours, setInputHours] = useState('');
  const [inputMinutes, setInputMinutes] = useState('');
  const [inputStep, setInputStep] = useState<InputStep>('hours');
  const [feedback, setFeedback] = useState<Feedback>(null);

  // Auto-start session on mount
  useEffect(() => {
    startSession('any');
  }, [startSession]);

  const zh = locale === 'zh';

  const t = {
    title: zh ? '测验模式' : 'Quiz Mode',
    prompt: zh ? '请将时钟拨到' : 'Set the clock to',
    enterHours: zh ? '输入小时' : 'Enter hours',
    enterMinutes: zh ? '输入分钟' : 'Enter minutes',
    hint: zh ? '提示：注意时针和分针的位置' : 'Hint: Pay attention to the hand positions',
    correct: zh ? '正确！' : 'Correct!',
    wrong: zh ? '再试一次' : 'Try again',
    next: zh ? '下一题' : 'Next',
    score: zh ? '正确率' : 'Accuracy',
    difficulty: zh ? '难度' : 'Difficulty',
    diffHour: zh ? '整点' : 'Hour',
    diffFive: zh ? '5分钟' : '5-min',
    diffAny: zh ? '任意' : 'Any',
  };

  const handleDigit = useCallback(
    (d: string) => {
      if (inputStep === 'hours') {
        setInputHours((prev) => (prev.length < 2 ? prev + d : prev));
      } else {
        setInputMinutes((prev) => (prev.length < 2 ? prev + d : prev));
      }
    },
    [inputStep],
  );

  const handleBackspace = useCallback(() => {
    if (inputStep === 'hours') {
      setInputHours((prev) => prev.slice(0, -1));
    } else {
      setInputMinutes((prev) => {
        const next = prev.slice(0, -1);
        if (next === '') setInputStep('hours');
        return next;
      });
    }
  }, [inputStep]);

  const handleConfirm = useCallback(() => {
    if (inputStep === 'hours') {
      // Move to minutes step
      setInputStep('minutes');
      return;
    }
    // Submit answer
    const h = parseInt(inputHours || '0', 10) % 12;
    const m = parseInt(inputMinutes || '0', 10) % 60;
    const answered: ClockTime = { hours: h, minutes: m, seconds: 0 };
    const isCorrect = submitAnswer(answered);
    setFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      setTimeout(() => setFeedback(null), 1200);
    } else {
      setTimeout(() => setFeedback(null), 800);
    }
  }, [inputStep, inputHours, inputMinutes, submitAnswer]);

  const handleNext = () => {
    nextQuestion();
    setInputHours('');
    setInputMinutes('');
    setInputStep('hours');
    setFeedback(null);
  };

  const handleDifficulty = (d: QuizDifficulty) => {
    startSession(d);
    setInputHours('');
    setInputMinutes('');
    setInputStep('hours');
    setFeedback(null);
  };

  const accuracy =
    currentSession && currentSession.totalAttempts > 0
      ? Math.round((currentSession.totalCorrect / currentSession.totalAttempts) * 100)
      : null;

  const targetStr = currentQuestion
    ? `${String(currentQuestion.targetTime.hours).padStart(2, '0')}:${String(currentQuestion.targetTime.minutes).padStart(2, '0')}`
    : '--:--';

  const inputDisplay = `${inputHours.padStart(2, '_')}:${inputMinutes.padStart(2, '_')}`;

  const feedbackClass =
    feedback === 'correct'
      ? 'border-2 border-green-400'
      : feedback === 'wrong'
        ? 'border-2 border-red-400 animate-shake'
        : 'border-2 border-transparent';

  return (
    <div className="bg-white/10 backdrop-blur rounded-xl p-4 space-y-3">
      {/* Title + score */}
      <div className="flex justify-between items-center">
        <span className="font-bold text-base">{t.title}</span>
        {accuracy !== null && (
          <span className="text-sm opacity-70">
            {t.score}: {accuracy}%
          </span>
        )}
      </div>

      {/* Difficulty buttons */}
      <div className="flex gap-2">
        {(['hour', 'five-minutes', 'any'] as QuizDifficulty[]).map((d) => {
          const label = d === 'hour' ? t.diffHour : d === 'five-minutes' ? t.diffFive : t.diffAny;
          const active = currentQuestion?.difficulty === d;
          return (
            <button
              key={d}
              onClick={() => handleDifficulty(d)}
              className={`flex-1 py-1 rounded-lg text-sm font-medium transition-colors ${
                active ? 'bg-white/40' : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Question */}
      {currentQuestion && (
        <div className={`rounded-lg p-3 transition-all ${feedbackClass}`}>
          <p className="text-sm opacity-70">{t.prompt}</p>
          <p className="text-3xl font-bold font-mono mt-1">{targetStr}</p>
        </div>
      )}

      {/* Hint */}
      {showHint && (
        <div className="text-sm bg-yellow-400/20 rounded-lg px-3 py-2 text-yellow-200">{t.hint}</div>
      )}

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`text-center font-bold py-1 rounded-lg ${
            feedback === 'correct' ? 'bg-green-500/30 text-green-200' : 'bg-red-500/30 text-red-200'
          }`}
        >
          {feedback === 'correct' ? t.correct : t.wrong}
        </div>
      )}

      {/* Input display */}
      <div className="text-center">
        <span className="text-sm opacity-60 block mb-1">
          {inputStep === 'hours' ? t.enterHours : t.enterMinutes}
        </span>
        <span className="text-2xl font-mono font-bold tracking-widest">{inputDisplay}</span>
      </div>

      {/* Numeric keyboard */}
      <NumericKeyboard onDigit={handleDigit} onBackspace={handleBackspace} onConfirm={handleConfirm} />

      {/* Next button */}
      <button
        onClick={handleNext}
        className="w-full py-2 rounded-lg bg-white/20 hover:bg-white/30 font-medium transition-colors"
      >
        {t.next}
      </button>
    </div>
  );
}
