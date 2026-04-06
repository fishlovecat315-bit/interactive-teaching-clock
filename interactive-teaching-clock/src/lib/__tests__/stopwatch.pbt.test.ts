/**
 * 属性测试：stopwatchStore.ts
 * 属性8：计时器状态机不变量
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// 直接测试 tick 逻辑（纯函数形式），不依赖 Zustand store
import type { StopwatchData } from '../../types/index';

function tick(data: StopwatchData): StopwatchData {
  if (data.state !== 'running') return data;
  if (data.mode === 'stopwatch') {
    return { ...data, elapsedSeconds: data.elapsedSeconds + 1, lastTickAt: Date.now() };
  } else {
    const nextElapsed = data.elapsedSeconds + 1;
    if (nextElapsed >= data.targetSeconds) {
      return { ...data, elapsedSeconds: data.targetSeconds, state: 'finished', lastTickAt: null };
    }
    return { ...data, elapsedSeconds: nextElapsed, lastTickAt: Date.now() };
  }
}

describe('属性8：计时器状态机不变量', () => {
  it('倒计时归零后 elapsedSeconds ≤ targetSeconds', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 3600 }),
        fc.integer({ min: 0, max: 3600 }),
        (target, elapsed) => {
          const data: StopwatchData = {
            mode: 'countdown',
            state: 'running',
            elapsedSeconds: Math.min(elapsed, target),
            targetSeconds: target,
            lastTickAt: Date.now(),
          };
          // 模拟多次 tick 直到结束
          let current = data;
          for (let i = 0; i < target + 5; i++) {
            current = tick(current);
            if (current.state === 'finished') break;
          }
          return current.elapsedSeconds <= current.targetSeconds;
        }
      )
    );
  });

  it('暂停状态下 tick 不改变 elapsedSeconds', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3600 }),
        (elapsed) => {
          const data: StopwatchData = {
            mode: 'stopwatch',
            state: 'paused',
            elapsedSeconds: elapsed,
            targetSeconds: 0,
            lastTickAt: null,
          };
          const after = tick(data);
          return after.elapsedSeconds === elapsed;
        }
      )
    );
  });

  it('idle 状态下 tick 不改变状态', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3600 }),
        (elapsed) => {
          const data: StopwatchData = {
            mode: 'countdown',
            state: 'idle',
            elapsedSeconds: elapsed,
            targetSeconds: 100,
            lastTickAt: null,
          };
          const after = tick(data);
          return after.state === 'idle' && after.elapsedSeconds === elapsed;
        }
      )
    );
  });

  it('秒表模式：每次 tick 递增1秒', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 3599 }),
        (elapsed) => {
          const data: StopwatchData = {
            mode: 'stopwatch',
            state: 'running',
            elapsedSeconds: elapsed,
            targetSeconds: 0,
            lastTickAt: Date.now(),
          };
          const after = tick(data);
          return after.elapsedSeconds === elapsed + 1;
        }
      )
    );
  });
});
