// 4.1 吸附到最近分钟刻度（每6°一格）
export function snapToMinute(angle: number): number {
  return Math.round(angle / 6) * 6 % 360;
}

// 4.2 吸附到5分钟刻度（每30°一格）
export function snapToFiveMinutes(angle: number): number {
  return Math.round(angle / 30) * 30 % 360;
}

// 4.3 吸附到整点刻度（每30°一格，分针）
export function snapToHour(angle: number): number {
  return Math.round(angle / 30) * 30 % 360;
}
