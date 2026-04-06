/**
 * 单元测试：snapLogic.ts
 * 验证需求 1.10
 */
import { describe, it, expect } from 'vitest';
import { snapToMinute, snapToFiveMinutes, snapToHour } from '../snapLogic';

describe('snapToMinute', () => {
  it('0° → 0°', () => expect(snapToMinute(0)).toBe(0));
  // Math.round(3/6)*6 = round(0.5)*6 = 1*6 = 6（四舍五入到6）
  it('3° → 6°（四舍五入到6）', () => expect(snapToMinute(3)).toBe(6));
  it('2° → 0°（向下吸附）', () => expect(snapToMinute(2)).toBe(0));
  it('4° → 6°（向上吸附）', () => expect(snapToMinute(4)).toBe(6));
  it('180° → 180°', () => expect(snapToMinute(180)).toBe(180));
  // Math.round(359/6)*6 % 360 = round(59.83)*6 % 360 = 60*6 % 360 = 360 % 360 = 0
  it('359° → 0°（吸附到360°=0°）', () => expect(snapToMinute(359)).toBe(0));
  // Math.round(357/6)*6 % 360 = round(59.5)*6 % 360 = 60*6 % 360 = 0
  it('357° → 0°（吸附到360°=0°）', () => expect(snapToMinute(357)).toBe(0));
  it('355° → 354°', () => expect(snapToMinute(355)).toBe(354));
  it('结果始终在 [0, 360)', () => {
    for (let a = 0; a < 360; a += 7) {
      const r = snapToMinute(a);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThan(360);
    }
  });
});

describe('snapToFiveMinutes', () => {
  it('0° → 0°', () => expect(snapToFiveMinutes(0)).toBe(0));
  // Math.round(15/30)*30 = round(0.5)*30 = 1*30 = 30（四舍五入到30）
  it('15° → 30°（四舍五入到30）', () => expect(snapToFiveMinutes(15)).toBe(30));
  it('14° → 0°（向下吸附）', () => expect(snapToFiveMinutes(14)).toBe(0));
  it('16° → 30°（向上吸附）', () => expect(snapToFiveMinutes(16)).toBe(30));
  it('180° → 180°', () => expect(snapToFiveMinutes(180)).toBe(180));
  it('结果是30的倍数', () => {
    for (let a = 0; a < 360; a += 11) {
      expect(snapToFiveMinutes(a) % 30).toBe(0);
    }
  });
});

describe('snapToHour', () => {
  it('0° → 0°', () => expect(snapToHour(0)).toBe(0));
  it('90° → 90°', () => expect(snapToHour(90)).toBe(90));
  it('结果是30的倍数', () => {
    for (let a = 0; a < 360; a += 13) {
      expect(snapToHour(a) % 30).toBe(0);
    }
  });
});
