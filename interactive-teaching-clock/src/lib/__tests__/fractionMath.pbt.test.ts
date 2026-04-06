/**
 * 属性测试：分数化简正确性
 * 属性2：分数化简综合正确性
 */
import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { gcd, calcFractions } from '../clockMath';

describe('属性2：分数化简综合正确性', () => {
  it('化简后分子分母互质：gcd(p, q) === 1', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 59 }), (m) => {
        const { simplified } = calcFractions(m);
        const [p, q] = simplified.split('/').map(Number);
        return gcd(p, q) === 1;
      })
    );
  });

  it('化简幂等性：再次化简结果不变', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 59 }), (m) => {
        const first = calcFractions(m);
        // 从化简结果中提取分子分母，再次化简
        const [p, q] = first.simplified.split('/').map(Number);
        const g = gcd(p, q);
        const p2 = p / g;
        const q2 = q / g;
        return `${p2}/${q2}` === first.simplified;
      })
    );
  });

  it('百分比在 [0%, 100%] 范围内', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 60 }), (m) => {
        const { percent } = calcFractions(m);
        const val = parseFloat(percent);
        return val >= 0 && val <= 100;
      })
    );
  });

  it('分数值与原始分钟数一致', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 59 }), (m) => {
        const { simplified } = calcFractions(m);
        const [p, q] = simplified.split('/').map(Number);
        // p/q === m/60
        return Math.abs(p / q - m / 60) < 1e-10;
      })
    );
  });
});
