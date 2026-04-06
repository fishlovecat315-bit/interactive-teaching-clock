/**
 * 属性测试：quizGenerator.ts
 * 属性5：随机时间无重复性
 */
import { describe, it, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { generateQuestion, resetLastGenerated } from '../quizGenerator';
import type { QuizDifficulty } from '../../types/index';

beforeEach(() => {
  resetLastGenerated();
});

describe('属性5：随机时间无重复性', () => {
  it('连续两次生成结果不相同（any 难度）', () => {
    fc.assert(
      fc.property(fc.constant('any' as QuizDifficulty), () => {
        resetLastGenerated();
        const q1 = generateQuestion('any');
        const q2 = generateQuestion('any');
        // 连续两次不相同
        return !(q1.targetTime.hours === q2.targetTime.hours &&
                 q1.targetTime.minutes === q2.targetTime.minutes);
      }),
      { numRuns: 50 }
    );
  });

  it('连续两次生成结果不相同（five-minutes 难度）', () => {
    fc.assert(
      fc.property(fc.constant('five-minutes' as QuizDifficulty), () => {
        resetLastGenerated();
        const q1 = generateQuestion('five-minutes');
        const q2 = generateQuestion('five-minutes');
        return !(q1.targetTime.hours === q2.targetTime.hours &&
                 q1.targetTime.minutes === q2.targetTime.minutes);
      }),
      { numRuns: 50 }
    );
  });
});
