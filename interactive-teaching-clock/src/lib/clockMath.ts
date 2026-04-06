import type { HandAngles, ClockTime } from '../types/index';

// 3.1 时间转角度
export function timeToAngles(h: number, m: number, s: number): HandAngles {
  const minuteAngle = (m / 60) * 360 + (s / 60) * 6;
  const hourAngle = ((h % 12) / 12) * 360 + (m / 60) * 30 + (s / 3600) * 0.5;
  const secondAngle = (s / 60) * 360;
  return { hourAngle, minuteAngle, secondAngle };
}

// 3.2 分针角度转分钟数
export function minuteAngleToMinutes(angle: number): number {
  return Math.round((angle / 360) * 60) % 60;
}

// 3.3 时针角度转小时数
export function hourAngleToHours(angle: number): number {
  return Math.floor((angle / 360) * 12) % 12;
}

// 3.4 经过时间计算（处理跨日）
export function calcElapsed(t1: ClockTime, t2: ClockTime): { hours: number; minutes: number } {
  const total1 = t1.hours * 60 + t1.minutes;
  const total2 = t2.hours * 60 + t2.minutes;
  let diff = total2 - total1;
  if (diff < 0) diff += 24 * 60;
  return { hours: Math.floor(diff / 60), minutes: diff % 60 };
}

// 3.5 SVG 扇形路径生成
export function sectorPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

// 3.6 极坐标转笛卡尔坐标
export function polarToCartesian(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = (deg - 90) * (Math.PI / 180);
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

// 3.7 最大公约数
export function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// 3.8 分数计算
export function calcFractions(minutes: number): {
  raw: string;
  simplified: string;
  mixed: string;
  percent: string;
} {
  const numerator = minutes;
  const denominator = 60;
  if (numerator === 0) {
    return { raw: '0/60', simplified: '0/1', mixed: '0', percent: '0.0%' };
  }
  const g = gcd(numerator, denominator);
  const p = numerator / g;
  const q = denominator / g;
  const percent = ((minutes / 60) * 100).toFixed(1) + '%';
  const mixed = p >= q ? `${Math.floor(p / q)} ${p % q}/${q}` : `${p}/${q}`;
  return {
    raw: `${numerator}/60`,
    simplified: `${p}/${q}`,
    mixed,
    percent,
  };
}

// 3.9 时针与分针夹角（0–180°）
export function handAngle(hourAngle: number, minuteAngle: number): number {
  const diff = Math.abs(hourAngle - minuteAngle);
  return Math.min(diff, 360 - diff);
}
