import { create } from 'zustand';
import { persistLang } from '../lib/storage';

type ActivePanel = 'controls' | 'style' | null;
type Locale = 'zh' | 'en';

interface UIStore {
  isFullscreen: boolean;
  isDrawerOpen: boolean;
  activePanel: ActivePanel;
  locale: Locale;
  // Actions
  toggleFullscreen: () => void;
  toggleDrawer: () => void;
  setActivePanel: (panel: ActivePanel) => void;
  setLocale: (locale: Locale) => void;
  initFullscreenListener: () => () => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  isFullscreen: false,
  isDrawerOpen: false,
  activePanel: null,
  locale: 'zh',

  toggleFullscreen: () => {
    const { isFullscreen } = get();
    if (!isFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {
          // Fullscreen request denied — silently ignore
        });
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    // State is synced via fullscreenchange event listener (see initFullscreenListener)
  },

  initFullscreenListener: () => {
    const handler = () => {
      set({ isFullscreen: !!document.fullscreenElement });
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  },

  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),

  setActivePanel: (panel) => set({ activePanel: panel }),

  setLocale: (locale) => {
    set({ locale });
    persistLang(locale);
  },
}));
