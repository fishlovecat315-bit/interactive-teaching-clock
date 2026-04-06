import { create } from 'zustand';
import type { StyleConfig, ClockTheme, ThemeId } from '../types/index';
import { getTheme, THEMES } from '../lib/themes';
import { persistStyle, hydrateStyle } from '../lib/storage';

const DEFAULT_CONFIG: StyleConfig = {
  themeId: 'bauhaus',
  customColors: {},
  showNumbers: true,
  showSecondHand: true,
  tickWeight: 'thin',
  numberSize: 20,
  hourFormat: '12',
  showDigitalDisplay: true,
};

function buildActiveTheme(config: StyleConfig): ClockTheme {
  const base = getTheme(config.themeId);
  return { ...base, ...config.customColors } as ClockTheme;
}

interface StyleStore {
  config: StyleConfig;
  activeTheme: ClockTheme;
  // Actions
  applyTheme: (themeId: ThemeId) => void;
  updateCustomColor: (key: keyof Omit<ClockTheme, 'id' | 'name'>, value: string) => void;
  updateConfig: (patch: Partial<StyleConfig>) => void;
  persist: () => void;
  hydrate: () => void;
}

export const useStyleStore = create<StyleStore>((set, get) => ({
  config: DEFAULT_CONFIG,
  activeTheme: buildActiveTheme(DEFAULT_CONFIG),

  applyTheme: (themeId) => {
    const config: StyleConfig = { ...get().config, themeId, customColors: {} };
    const activeTheme = buildActiveTheme(config);
    set({ config, activeTheme });
    persistStyle(config);
  },

  updateCustomColor: (key, value) => {
    const config: StyleConfig = {
      ...get().config,
      customColors: { ...get().config.customColors, [key]: value },
    };
    const activeTheme = buildActiveTheme(config);
    set({ config, activeTheme });
    persistStyle(config);
  },

  updateConfig: (patch) => {
    const config: StyleConfig = { ...get().config, ...patch };
    const activeTheme = buildActiveTheme(config);
    set({ config, activeTheme });
    persistStyle(config);
  },

  persist: () => {
    persistStyle(get().config);
  },

  hydrate: () => {
    const saved = hydrateStyle();
    if (saved) {
      const themeId: ThemeId = saved.themeId in THEMES ? saved.themeId : 'bauhaus';
      const config: StyleConfig = { ...DEFAULT_CONFIG, ...saved, themeId, showDigitalDisplay: true };
      set({ config, activeTheme: buildActiveTheme(config) });
    }
  },
}));
