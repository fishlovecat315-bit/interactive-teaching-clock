'use client';
import { useClockStore } from '../../stores/clockStore';
import { useUIStore } from '../../stores/uiStore';
import { useStyleStore } from '../../stores/styleStore';
import StylePanel from './StylePanel';
import DigitalDisplayWrapper from '../clock/DigitalDisplayWrapper';

export default function ControlPanel() {
  const { mode, setMode, randomize, reset } = useClockStore();
  const locale = useUIStore((s) => s.locale);
  const showDigitalDisplay = useStyleStore((s) => s.config.showDigitalDisplay);
  const isZh = locale === 'zh';

  return (
    <div className="w-[280px] flex-shrink-0 flex flex-col gap-4 overflow-y-auto max-h-screen py-4 px-3">
      {/* 数字时钟 — 仅勾选时显示，且容器随内容出现/消失 */}
      {showDigitalDisplay && (
        <div className="rounded-xl bg-white/10 px-4 py-3 text-center">
          <DigitalDisplayWrapper locale={locale || 'zh'} />
        </div>
      )}
      {/* 时钟控制 */}
      <section>
        <h3 className="text-xs font-semibold uppercase opacity-50 mb-2 tracking-wider">
          {isZh ? '时钟控制' : 'Clock Controls'}
        </h3>
        <div className="flex flex-col gap-2">
          {/* 实时时间 */}
          <label className="flex items-center justify-between cursor-pointer min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 transition-colors">
            <span className="text-sm">{isZh ? '实时时间' : 'Real Time'}</span>
            <input
              type="checkbox"
              checked={mode === 'realtime'}
              onChange={(e) => setMode(e.target.checked ? 'realtime' : 'manual')}
              className="w-4 h-4 cursor-pointer"
            />
          </label>

          {/* 重置 + 随机 */}
          <div className="flex gap-2">
            <button
              onClick={reset}
              className="flex-1 min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
            >
              {isZh ? '重置' : 'Reset'}
            </button>
            <button
              onClick={randomize}
              className="flex-1 min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
              title={isZh ? '随机生成' : 'Randomize'}
            >
              🎲 {isZh ? '随机' : 'Random'}
            </button>
          </div>
        </div>
      </section>

      {/* 样式配置 */}
      <section>
        <h3 className="text-xs font-semibold uppercase opacity-50 mb-2 tracking-wider">
          {isZh ? '样式配置' : 'Style'}
        </h3>
        <StylePanel />
      </section>
    </div>
  );
}
