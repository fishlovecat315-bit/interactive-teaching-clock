'use client';

import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import { handAngle } from '../../lib/clockMath';

export default function AngleMode() {
  const angles = useClockStore((s) => s.angles);
  const locale = useUIStore((s) => s.locale);

  const { hourAngle, minuteAngle } = angles;
  const between = handAngle(hourAngle, minuteAngle);

  const fromTwelveLabel =
    locale === 'zh' ? '从12点到分针' : 'From 12 to minute hand';
  const betweenLabel =
    locale === 'zh' ? '时针与分针夹角' : 'Hour-minute angle';

  return (
    <div className="flex flex-col gap-3 p-4 rounded-xl bg-white/10 backdrop-blur">
      <div className="flex justify-between items-center">
        <span className="text-sm opacity-80">{fromTwelveLabel}</span>
        <span className="text-lg font-semibold tabular-nums">
          {minuteAngle.toFixed(1)}°
        </span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm opacity-80">{betweenLabel}</span>
        <span className="text-lg font-semibold tabular-nums">
          {between.toFixed(1)}°
        </span>
      </div>
    </div>
  );
}
