/**
 * 单元测试：clockMath.ts
 * 验证需求 1.6、4.5、6.3
 */
import { describe, it, expect } from 'vitest';
import {
  timeToAngles,
  minuteAngleToMinutes,
  hourAngleToHours,
  calcElapsed,
  calcFractions,
  handAngle,
  gcd,
  sectorPath,
  polarToCartesian,
} from '../clockMath';

describe('timeToAngles', () => {
  it('3:00 → 时针90°，分针0°', () => {
    const { hourAngle, minuteAngle } = timeToAngles(3, 0, 0);
    expect(hourAngle).toBe(90);
    expect(minuteAngle).toBe(0);
  });

  it('12:30 → 时针15°（12%12=0，加30分偏移），分针180°', () => {
    const { hourAngle, minuteAngle } = timeToAngles(12, 30, 0);
    // h=12 → h%12=0 → hourAngle = 0 + (30/60)*30 = 15°
    expect(hourAngle).toBeCloseTo(15, 5);
    expect(minuteAngle).toBe(180);
  });

  it('6:00 → 时针180°，分针0°', () => {
    const { hourAngle, minuteAngle } = timeToAngles(6, 0, 0);
    expect(hourAngle).toBe(180);
    expect(minuteAngle).toBe(0);
  });

  it('0:00 → 时针0°，分针0°，秒针0°', () => {
    const { hourAngle, minuteAngle, secondAngle } = timeToAngles(0, 0, 0);
    expect(hourAngle).toBe(0);
    expect(minuteAngle).toBe(0);
    expect(secondAngle).toBe(0);
  });

  it('11:59 → 时针接近360°', () => {
    const { hourAngle } = timeToAngles(11, 59, 0);
    expect(hourAngle).toBeCloseTo(359.5, 1);
  });

  it('秒针：30秒 → 180°', () => {
    const { secondAngle } = timeToAngles(0, 0, 30);
    expect(secondAngle).toBe(180);
  });
});

describe('minuteAngleToMinutes', () => {
  it('0° → 0分', () => expect(minuteAngleToMinutes(0)).toBe(0));
  it('180° → 30分', () => expect(minuteAngleToMinutes(180)).toBe(30));
  it('360° → 0分（取模）', () => expect(minuteAngleToMinutes(360)).toBe(0));
  it('90° → 15分', () => expect(minuteAngleToMinutes(90)).toBe(15));
});

describe('hourAngleToHours', () => {
  it('0° → 0时', () => expect(hourAngleToHours(0)).toBe(0));
  it('90° → 3时', () => expect(hourAngleToHours(90)).toBe(3));
  it('180° → 6时', () => expect(hourAngleToHours(180)).toBe(6));
  it('360° → 0时（取模）', () => expect(hourAngleToHours(360)).toBe(0));
});

describe('calcElapsed', () => {
  it('正常情况：1:00 → 2:30 = 1小时30分', () => {
    const r = calcElapsed({ hours: 1, minutes: 0, seconds: 0 }, { hours: 2, minutes: 30, seconds: 0 });
    expect(r.hours).toBe(1);
    expect(r.minutes).toBe(30);
  });

  it('跨日情况：t2 < t1，结果非负', () => {
    const r = calcElapsed({ hours: 23, minutes: 0, seconds: 0 }, { hours: 1, minutes: 0, seconds: 0 });
    expect(r.hours).toBe(2);
    expect(r.minutes).toBe(0);
  });

  it('相同时间 → 0小时0分', () => {
    const r = calcElapsed({ hours: 5, minutes: 30, seconds: 0 }, { hours: 5, minutes: 30, seconds: 0 });
    expect(r.hours).toBe(0);
    expect(r.minutes).toBe(0);
  });

  it('结果始终非负', () => {
    const r = calcElapsed({ hours: 10, minutes: 0, seconds: 0 }, { hours: 9, minutes: 0, seconds: 0 });
    expect(r.hours * 60 + r.minutes).toBeGreaterThanOrEqual(0);
  });
});

describe('calcFractions', () => {
  it('0分 → 0/60', () => {
    const f = calcFractions(0);
    expect(f.raw).toBe('0/60');
    expect(f.simplified).toBe('0/1');
    expect(f.percent).toBe('0.0%');
  });

  it('15分 → 1/4', () => {
    const f = calcFractions(15);
    expect(f.simplified).toBe('1/4');
    expect(f.percent).toBe('25.0%');
  });

  it('30分 → 1/2', () => {
    const f = calcFractions(30);
    expect(f.simplified).toBe('1/2');
    expect(f.percent).toBe('50.0%');
  });

  it('45分 → 3/4', () => {
    const f = calcFractions(45);
    expect(f.simplified).toBe('3/4');
    expect(f.percent).toBe('75.0%');
  });

  it('60分 → 1（带分数）', () => {
    const f = calcFractions(60);
    expect(f.raw).toBe('60/60');
  });
});

describe('handAngle', () => {
  it('时针分针重合 → 0°', () => {
    expect(handAngle(0, 0)).toBe(0);
  });

  it('时针0°，分针180° → 180°', () => {
    expect(handAngle(0, 180)).toBe(180);
  });

  it('时针90°，分针270° → 180°', () => {
    expect(handAngle(90, 270)).toBe(180);
  });

  it('结果始终在 [0, 180]', () => {
    expect(handAngle(350, 10)).toBeLessThanOrEqual(180);
    expect(handAngle(350, 10)).toBeGreaterThanOrEqual(0);
  });
});

describe('gcd', () => {
  it('gcd(12, 8) = 4', () => expect(gcd(12, 8)).toBe(4));
  it('gcd(60, 15) = 15', () => expect(gcd(60, 15)).toBe(15));
  it('gcd(7, 3) = 1（互质）', () => expect(gcd(7, 3)).toBe(1));
  it('gcd(0, 5) = 5', () => expect(gcd(0, 5)).toBe(5));
});

describe('polarToCartesian', () => {
  it('0°（12点方向）→ 正上方', () => {
    const { x, y } = polarToCartesian(200, 200, 100, 0);
    expect(x).toBeCloseTo(200, 5);
    expect(y).toBeCloseTo(100, 5);
  });

  it('90°（3点方向）→ 正右方', () => {
    const { x, y } = polarToCartesian(200, 200, 100, 90);
    expect(x).toBeCloseTo(300, 5);
    expect(y).toBeCloseTo(200, 5);
  });
});

describe('sectorPath', () => {
  it('生成有效 SVG 路径字符串', () => {
    const path = sectorPath(200, 200, 100, 0, 90);
    expect(path).toContain('M');
    expect(path).toContain('A');
    expect(path).toContain('Z');
  });

  it('超过180°使用 largeArc=1', () => {
    const path = sectorPath(200, 200, 100, 0, 270);
    expect(path).toContain(' 1 ');
  });
});
