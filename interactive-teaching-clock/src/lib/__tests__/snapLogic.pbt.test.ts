/**
 * 属性测试：吸附幂等性
 * **Validates: Requirements 属性7**
 *
 * 属性7：对任意角度 θ ∈ [0, 360)，snap(snap(θ)) === snap(θ)
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { snapToMinute, snapToFiveMinutes, snapToHour } from '../snapLogic';

describe('snapLogic — 属性7：吸附幂等性', () => {
  it('snapToMinute 幂等性：snap(snap(θ)) === snap(θ)', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 359.9999, noNaN: true }), (angle) => {
        const once = snapToMinute(angle);
        const twice = snapToMinute(once);
        expect(twice).toBe(once);
      })
    );
  });

  it('snapToFiveMinutes 幂等性：snap(snap(θ)) === snap(θ)', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 359.9999, noNaN: true }), (angle) => {
        const once = snapToFiveMinutes(angle);
        const twice = snapToFiveMinutes(once);
        expect(twice).toBe(once);
      })
    );
  });

  it('snapToHour 幂等性：snap(snap(θ)) === snap(θ)', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 359.9999, noNaN: true }), (angle) => {
        const once = snapToHour(angle);
        const twice = snapToHour(once);
        expect(twice).toBe(once);
      })
    );
  });
});
