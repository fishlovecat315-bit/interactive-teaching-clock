'use client';
import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import type { TeachingMode } from '../../types/index';

const MODES: { id: TeachingMode; icon: string; zhLabel: string; enLabel: string }[] = [
  { id: 'time',      icon: '🕐', zhLabel: '时间', enLabel: 'Time'     },
  { id: 'angle',     icon: '📐', zhLabel: '角度', enLabel: 'Angle'    },
  { id: 'fraction',  icon: '½',  zhLabel: '分数', enLabel: 'Fraction' },
  { id: 'quiz',      icon: '❓', zhLabel: '测验', enLabel: 'Quiz'     },
  { id: 'stopwatch', icon: '⏱', zhLabel: '计时', enLabel: 'Timer'    },
];

export default function NavModeSelector() {
  const { teachingMode, setTeachingMode } = useClockStore();
  const locale = useUIStore((s) => s.locale);

  return (
    // w-full + justify-between: 首尾贴边，中间等距
    <nav className="flex w-full items-center justify-between">
      {MODES.map(({ id, icon, zhLabel, enLabel }) => {
        const isActive = teachingMode === id;
        const label = locale === 'zh' ? zhLabel : enLabel;
        return (
          <button
            key={id}
            onClick={() => setTeachingMode(teachingMode === id ? 'none' : id)}
            title={label}
            className={`
              flex flex-col items-center justify-center gap-0.5
              px-3 py-1.5 rounded-lg text-sm font-medium transition-all min-w-[44px]
              ${isActive
                ? 'bg-white/25 ring-1 ring-white/50'
                : 'hover:bg-white/15 opacity-60 hover:opacity-100'
              }
            `}
          >
            <span className="text-lg leading-none">{icon}</span>
            <span className="text-xs leading-none mt-0.5">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
