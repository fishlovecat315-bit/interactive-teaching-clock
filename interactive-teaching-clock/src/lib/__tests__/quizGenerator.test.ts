/**
 * 单元测试：quizGenerator.ts
 * 验证需求 7
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { generateQuestion, validateAnswer, resetLastGenerated } from '../quizGenerator';

beforeEach(() => {
  resetLastGenerated();
});

describe('generateQuestion — 难度约束', () => {
  it('hour 难度：minutes 始终为 0', () => {
    for (let i = 0; i < 20; i++) {
      resetLastGenerated();
      const q = generateQuestion('hour');
      expect(q.targetTime.minutes).toBe(0);
    }
  });

  it('five-minutes 难度：minutes 是5的倍数', () => {
    for (let i = 0; i < 20; i++) {
      resetLastGenerated();
      const q = generateQuestion('five-minutes');
      expect(q.targetTime.minutes % 5).toBe(0);
    }
  });

  it('any 难度：minutes 在 [0, 59]', () => {
    for (let i = 0; i < 20; i++) {
      resetLastGenerated();
      const q = generateQuestion('any');
      expect(q.targetTime.minutes).toBeGreaterThanOrEqual(0);
      expect(q.targetTime.minutes).toBeLessThanOrEqual(59);
    }
  });

  it('hours 在 [0, 11]', () => {
    for (let i = 0; i < 20; i++) {
      resetLastGenerated();
      const q = generateQuestion('any');
      expect(q.targetTime.hours).toBeGreaterThanOrEqual(0);
      expect(q.targetTime.hours).toBeLessThanOrEqual(11);
    }
  });

  it('每题有唯一 id', () => {
    resetLastGenerated();
    const q1 = generateQuestion('any');
    resetLastGenerated();
    const q2 = generateQuestion('any');
    expect(q1.id).not.toBe(q2.id);
  });
});

describe('validateAnswer — 答案验证', () => {
  it('完全正确 → true', () => {
    expect(validateAnswer(
      { hours: 3, minutes: 15, seconds: 0 },
      { hours: 3, minutes: 15, seconds: 0 }
    )).toBe(true);
  });

  it('误差恰好1分钟 → true', () => {
    expect(validateAnswer(
      { hours: 3, minutes: 15, seconds: 0 },
      { hours: 3, minutes: 16, seconds: 0 }
    )).toBe(true);
    expect(validateAnswer(
      { hours: 3, minutes: 15, seconds: 0 },
      { hours: 3, minutes: 14, seconds: 0 }
    )).toBe(true);
  });

  it('误差2分钟 → false', () => {
    expect(validateAnswer(
      { hours: 3, minutes: 15, seconds: 0 },
      { hours: 3, minutes: 17, seconds: 0 }
    )).toBe(false);
  });

  it('跨12小时边界：11:59 vs 12:00 → true', () => {
    expect(validateAnswer(
      { hours: 11, minutes: 59, seconds: 0 },
      { hours: 0, minutes: 0, seconds: 0 }
    )).toBe(true);
  });

  it('跨12小时边界：12:00 vs 11:59 → true', () => {
    expect(validateAnswer(
      { hours: 0, minutes: 0, seconds: 0 },
      { hours: 11, minutes: 59, seconds: 0 }
    )).toBe(true);
  });
});
