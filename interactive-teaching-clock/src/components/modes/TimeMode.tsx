'use client';

import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import { useStyleStore } from '../../stores/styleStore';

export default function TimeMode() {
  const { time, startTime, markStartTime, clearStartTime } = useClockStore();
  const locale = useUIStore((s) => s.locale);
  const activeTheme = useStyleStore((s) => s.activeTheme);

  const isZh = locale === 'zh';
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (h: number, m: number) => `${pad(h)}:${pad(m)}`;

  return (
    <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-white/10 backdrop-blur">
      {!startTime ? (
        /* Step 1: mark start */
        <button
          onClick={markStartTime}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          style={{ backgroundColor: activeTheme.accent + 'cc' }}
        >
          📌 {isZh
            ? `标记起始时间 ${fmt(time.hours, time.minutes)}`
            : `Mark start ${fmt(time.hours, time.minutes)}`}
        </button>
      ) : (
        /* Step 2: showing result, drag to end time */
        <>
          <span className="text-sm opacity-60">
            {isZh ? `起始 ${fmt(startTime.hours, startTime.minutes)}` : `Start ${fmt(startTime.hours, startTime.minutes)}`}
          </span>
          <span className="opacity-40">→</span>
          <span className="text-sm opacity-60">
            {isZh ? `拨到结束时间` : `Drag to end time`}
          </span>
          <button
            onClick={clearStartTime}
            className="ml-2 px-3 py-1.5 rounded-lg text-xs bg-white/15 hover:bg-white/25 transition-colors"
          >
            {isZh ? '清除' : 'Clear'}
          </button>
        </>
      )}
    </div>
  );
}
