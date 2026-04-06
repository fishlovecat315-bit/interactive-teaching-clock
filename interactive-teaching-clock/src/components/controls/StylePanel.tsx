'use client';
import { useStyleStore } from '../../stores/styleStore';
import { useUIStore } from '../../stores/uiStore';
import { THEMES } from '../../lib/themes';
import type { ThemeId, ClockTheme } from '../../types/index';

export default function StylePanel() {
  const { config, activeTheme, applyTheme, updateCustomColor, updateConfig } = useStyleStore();
  const locale = useUIStore((s) => s.locale);
  const isZh = locale === 'zh';

  const themeIds = Object.keys(THEMES) as ThemeId[];

  // Color pickers for customization
  const colorFields: { key: keyof Omit<ClockTheme, 'id' | 'name'>; zhLabel: string; enLabel: string }[] = [
    { key: 'hourHand', zhLabel: '时针', enLabel: 'Hour Hand' },
    { key: 'minuteHand', zhLabel: '分针', enLabel: 'Minute Hand' },
    { key: 'secondHand', zhLabel: '秒针', enLabel: 'Second Hand' },
    { key: 'dialBackground', zhLabel: '表盘背景', enLabel: 'Dial BG' },
    { key: 'outerRing', zhLabel: '外圈', enLabel: 'Outer Ring' },
    { key: 'numbers', zhLabel: '数字', enLabel: 'Numbers' },
  ];

  return (
    <div className="space-y-4">
      {/* Theme selection */}
      <div>
        <p className="text-sm font-medium mb-2 opacity-80">{isZh ? '预设主题' : 'Themes'}</p>
        <div className="grid grid-cols-3 gap-2">
          {themeIds.map((id) => {
            const theme = THEMES[id];
            const isActive = config.themeId === id;
            return (
              <button
                key={id}
                onClick={() => applyTheme(id)}
                title={theme.name}
                className={`
                  h-10 rounded-lg text-xs font-medium transition-all
                  ${isActive ? 'ring-2 ring-white/80 scale-105' : 'hover:scale-102 opacity-80 hover:opacity-100'}
                `}
                style={{ backgroundColor: theme.dialBackground, color: theme.numbers, border: `2px solid ${theme.outerRing}` }}
              >
                {theme.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom colors */}
      <div>
        <p className="text-sm font-medium mb-2 opacity-80">{isZh ? '自定义颜色' : 'Custom Colors'}</p>
        <div className="grid grid-cols-2 gap-2">
          {colorFields.map(({ key, zhLabel, enLabel }) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="color"
                value={(activeTheme as unknown as Record<string, string>)[key] || '#000000'}
                onChange={(e) => updateCustomColor(key, e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="text-xs opacity-80">{isZh ? zhLabel : enLabel}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">{isZh ? '显示数字' : 'Show Numbers'}</span>
          <input
            type="checkbox"
            checked={config.showNumbers}
            onChange={(e) => updateConfig({ showNumbers: e.target.checked })}
            className="w-4 h-4 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">{isZh ? '显示秒针' : 'Show Second Hand'}</span>
          <input
            type="checkbox"
            checked={config.showSecondHand}
            onChange={(e) => updateConfig({ showSecondHand: e.target.checked })}
            className="w-4 h-4 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">{isZh ? '显示数字时钟' : 'Digital Display'}</span>
          <input
            type="checkbox"
            checked={config.showDigitalDisplay}
            onChange={(e) => updateConfig({ showDigitalDisplay: e.target.checked })}
            className="w-4 h-4 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">{isZh ? '24小时制' : '24-hour format'}</span>
          <input
            type="checkbox"
            checked={config.hourFormat === '24'}
            onChange={(e) => updateConfig({ hourFormat: e.target.checked ? '24' : '12' })}
            className="w-4 h-4 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">{isZh ? '粗刻度线' : 'Thick Ticks'}</span>
          <input
            type="checkbox"
            checked={config.tickWeight === 'thick'}
            onChange={(e) => updateConfig({ tickWeight: e.target.checked ? 'thick' : 'thin' })}
            className="w-4 h-4 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
