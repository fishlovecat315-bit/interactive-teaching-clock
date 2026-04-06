'use client';
import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import type { TeachingMode } from '../../types/index';

const MODES: { id: TeachingMode; icon: string; zhLabel: string; enLabel: string }[] = [
  { id: 'time', icon: '🕐', zhLabel: '时间', enLabel: 'Time' },
  { id: 'angle', icon: '📐', zhLabel: '角度', enLabel: 'Angle' },
  { id: 'fraction', icon: '½', zhLabel: '分数', enLabel: 'Fraction' },
  { id: 'quiz', icon: '❓', zhLabel: '测验', enLabel: 'Quiz' },
  { id: 'stopwatch', icon: '⏱', zhLabel: '计时', enLabel: 'Timer' },
];

export default function ModeSelector() {
  const { teachingMode, setTeachingMode } = useClockStore();
  const locale = useUIStore((s) => s.locale);

  const handleClick = (id: TeachingMode) => {
    // Toggle: click active mode to deactivate
    setTeachingMode(teachingMode === id ? 'none' : id);
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {MODES.map(({ id, icon, zhLabel, enLabel }) => {
        const isActive = teachingMode === id;
        const label = locale === 'zh' ? zhLabel : enLabel;
        return (
          <button
            key={id}
            onClick={() => handleClick(id)}
            title={label}
            className={`
              min-w-[44px] min-h-[44px] flex flex-col items-center justify-center
              px-3 py-2 rounded-xl text-sm font-medium transition-all
              ${isActive
                ? 'bg-white/40 shadow-inner ring-2 ring-white/60'
                : 'bg-white/10 hover:bg-white/20'
              }
            `}
          >
            <span className="text-xl">{icon}</span>
            <span className="text-xs mt-0.5 opacity-80">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
