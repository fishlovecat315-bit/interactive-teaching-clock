'use client';
import { useEffect, useRef } from 'react';
import { useStopwatchStore } from '../../stores/stopwatchStore';
import { useUIStore } from '../../stores/uiStore';

export default function StopwatchMode() {
  const { data, start, pause, reset, setTarget, switchMode } = useStopwatchStore();
  const locale = useUIStore((s: { locale: 'zh' | 'en' }) => s.locale);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 驱动 tick：state === 'running' 时每秒调用一次
  useEffect(() => {
    if (data.state === 'running') {
      intervalRef.current = setInterval(() => {
        useStopwatchStore.getState().tick();
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [data.state]);

  function formatSeconds(s: number): string {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  const displaySeconds =
    data.mode === 'stopwatch'
      ? data.elapsedSeconds
      : Math.max(0, data.targetSeconds - data.elapsedSeconds);

  const isZh = locale === 'zh';

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* 模式切换 */}
      <div className="flex gap-2">
        <button
          onClick={() => switchMode('stopwatch')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            data.mode === 'stopwatch' ? 'bg-blue-500 text-white' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          {isZh ? '秒表' : 'Stopwatch'}
        </button>
        <button
          onClick={() => switchMode('countdown')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            data.mode === 'countdown' ? 'bg-blue-500 text-white' : 'bg-white/10 hover:bg-white/20'
          }`}
        >
          {isZh ? '倒计时' : 'Countdown'}
        </button>
      </div>

      {/* 倒计时目标设置 */}
      {data.mode === 'countdown' && data.state === 'idle' && (
        <div className="flex items-center gap-2">
          <label className="text-sm">{isZh ? '目标时长（分钟）' : 'Target (minutes)'}</label>
          <input
            type="number"
            min={1}
            max={99}
            defaultValue={Math.floor(data.targetSeconds / 60) || 5}
            onChange={(e) => setTarget(Number(e.target.value) * 60)}
            className="w-16 px-2 py-1 rounded bg-white/10 text-center"
          />
        </div>
      )}

      {/* 时间显示 */}
      <div
        className={`text-6xl font-mono font-bold tabular-nums ${
          data.state === 'finished' ? 'text-red-400 animate-pulse' : ''
        }`}
      >
        {formatSeconds(displaySeconds)}
      </div>

      {/* 时间到提示 */}
      {data.state === 'finished' && (
        <div className="text-xl font-bold text-red-400">
          {isZh ? '时间到！' : "Time's up!"}
        </div>
      )}

      {/* 控制按钮 */}
      <div className="flex gap-3">
        {data.state !== 'running' ? (
          <button
            onClick={start}
            disabled={data.state === 'finished'}
            className="min-w-[44px] min-h-[44px] px-6 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
          >
            {isZh ? '开始' : 'Start'}
          </button>
        ) : (
          <button
            onClick={pause}
            className="min-w-[44px] min-h-[44px] px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
          >
            {isZh ? '暂停' : 'Pause'}
          </button>
        )}
        <button
          onClick={reset}
          className="min-w-[44px] min-h-[44px] px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-medium transition-colors"
        >
          {isZh ? '重置' : 'Reset'}
        </button>
      </div>
    </div>
  );
}
