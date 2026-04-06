'use client';
import { useUIStore } from '../../stores/uiStore';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useUIStore();

  const toggle = () => {
    setLocale(locale === 'zh' ? 'en' : 'zh');
  };

  return (
    <button
      onClick={toggle}
      className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
      title={locale === 'zh' ? 'Switch to English' : '切换到中文'}
    >
      {locale === 'zh' ? 'EN' : '中文'}
    </button>
  );
}
