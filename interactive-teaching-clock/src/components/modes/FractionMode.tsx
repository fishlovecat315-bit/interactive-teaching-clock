'use client';
import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import { calcFractions } from '../../lib/clockMath';

export default function FractionMode() {
  const minutes = useClockStore((s) => s.time.minutes);
  const locale = useUIStore((s) => s.locale);
  const fractions = calcFractions(minutes);

  const labels =
    locale === 'zh'
      ? { raw: '未化简', simplified: '最简分数', mixed: '带分数', percent: '百分比' }
      : { raw: 'Fraction', simplified: 'Simplified', mixed: 'Mixed', percent: 'Percent' };

  const rows = [
    { label: labels.raw, value: fractions.raw },
    { label: labels.simplified, value: fractions.simplified },
    { label: labels.mixed, value: fractions.mixed },
    { label: labels.percent, value: fractions.percent },
  ];

  return (
    <div className="bg-white/10 backdrop-blur rounded-xl p-4 space-y-3">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between items-center">
          <span className="text-sm opacity-70">{label}</span>
          <span className="text-xl font-bold font-mono">{value}</span>
        </div>
      ))}
    </div>
  );
}
