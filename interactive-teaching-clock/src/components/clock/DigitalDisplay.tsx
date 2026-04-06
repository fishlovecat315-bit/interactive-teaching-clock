'use client';
import type { ClockTime } from '../../types/index';

interface DigitalDisplayProps {
  time: ClockTime;
  locale: string;
  hourFormat: '12' | '24';
  showDigitalDisplay: boolean;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatTime(time: ClockTime, locale: string, format: '12' | '24'): string {
  const { hours, minutes, seconds } = time;

  if (format === '24') {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  // 12-hour format
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const isAM = hours < 12;
  const isZh = locale.startsWith('zh');
  const period = isZh ? (isAM ? '上午' : '下午') : (isAM ? 'AM' : 'PM');

  return `${period} ${pad(h12)}:${pad(minutes)}:${pad(seconds)}`;
}

export default function DigitalDisplay({
  time,
  locale,
  hourFormat,
  showDigitalDisplay,
}: DigitalDisplayProps) {
  if (!showDigitalDisplay) return null;

  return (
    <div className="flex justify-center items-center py-3">
      <span className="font-mono text-4xl tracking-widest select-none">
        {formatTime(time, locale, hourFormat)}
      </span>
    </div>
  );
}
