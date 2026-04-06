'use client';
import { useClockStore } from '../../stores/clockStore';
import { useStyleStore } from '../../stores/styleStore';
import { useUIStore } from '../../stores/uiStore';
import DigitalDisplay from './DigitalDisplay';

export default function DigitalDisplayWrapper({ locale }: { locale: string }) {
  const time = useClockStore((s) => s.time);
  const { config } = useStyleStore();
  const storeLocale = useUIStore((s) => s.locale);

  return (
    <DigitalDisplay
      time={time}
      locale={storeLocale || locale}
      hourFormat={config.hourFormat}
      showDigitalDisplay={config.showDigitalDisplay}
    />
  );
}
