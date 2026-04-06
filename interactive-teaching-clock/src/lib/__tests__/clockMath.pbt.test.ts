/**
 * 属性测试：clockMath.ts
 * 属性1：时间与角度往返转换
 * 属性3：角度范围约束
 * 属性4：经过时间计算正确性
 */
import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import {
  timeToAngles,
  minuteAngleToMinutes,
  hourAngleToHours,
  calcElapsed,
  handAngle,
} from '../clockMath';

describe('属性1：时间与角度往返转换', () => {
  it('分针：angle_to_minutes(time_to_angle(m)) ≈ m，误差 ≤ 1分钟', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 11 }),
        fc.integer({ min: 0, max: 59 }),
        (h, m) => {
          const { minuteAngle } = timeToAngles(h, m, 0);
          const recovered = minuteAngleToMinutes(minuteAngle);
          return Math.abs(recovered - m) <= 1 || Math.abs(recovered - m) >= 59;
        }
      )
    );
  });

  it('时针：angle_to_hours(time_to_angle(h)) ≈ h（整点时精确）', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 11 }),
        (h) => {
          const { hourAngle } = timeToAngles(h, 0, 0);
          const recovered = hourAngleToHours(hourAngle);
          return recovered === h % 12;
        }
      )
    );
  });
});

describe('属性3：角度范围约束', () => {
  it('分针角度 ∈ [0°, 360°)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 11 }),
        fc.integer({ min: 0, max: 59 }),
        fc.integer({ min: 0, max: 59 }),
        (h, m, s) => {
          const { minuteAngle } = timeToAngles(h, m, s);
          return minuteAngle >= 0 && minuteAngle < 360;
        }
      )
    );
  });

  it('时针角度 ∈ [0°, 360°)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 11 }),
        fc.integer({ min: 0, max: 59 }),
        fc.integer({ min: 0, max: 59 }),
        (h, m, s) => {
          const { hourAngle } = timeToAngles(h, m, s);
          return hourAngle >= 0 && hourAngle < 360;
        }
      )
    );
  });

  it('时针与分针夹角 ∈ [0°, 180°]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 359.99, noNaN: true }),
        fc.double({ min: 0, max: 359.99, noNaN: true }),
        (ha, ma) => {
          const angle = handAngle(ha, ma);
          return angle >= 0 && angle <= 180;
        }
      )
    );
  });
});

describe('属性4：经过时间计算正确性', () => {
  it('结果始终非负', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        (h1, m1, h2, m2) => {
          const t1 = { hours: h1, minutes: m1, seconds: 0 };
          const t2 = { hours: h2, minutes: m2, seconds: 0 };
          const { hours, minutes } = calcElapsed(t1, t2);
          return hours >= 0 && minutes >= 0;
        }
      )
    );
  });

  it('经过时间 < 24小时', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        (h1, m1, h2, m2) => {
          const t1 = { hours: h1, minutes: m1, seconds: 0 };
          const t2 = { hours: h2, minutes: m2, seconds: 0 };
          const { hours, minutes } = calcElapsed(t1, t2);
          return hours * 60 + minutes < 24 * 60;
        }
      )
    );
  });
});
