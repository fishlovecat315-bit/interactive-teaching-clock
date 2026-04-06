import type { ThemeId, ClockTheme } from '../types/index';

export const THEMES: Record<ThemeId, ClockTheme> = {
  // 包豪斯：几何感，红黑黄三色，粗线条
  bauhaus: {
    id: 'bauhaus', name: '包豪斯',
    dialBackground: '#F5F0E8', outerRing: '#1A1A1A', innerRing: '#1A1A1A',
    hourHand: '#1A1A1A', minuteHand: '#CC0000', secondHand: '#F5C800',
    numbers: '#1A1A1A', tickMarks: '#1A1A1A', accent: '#CC0000',
    background: '#E8E0D0', foreground: '#1A1A1A',
    numberStyle: 'arabic',
  },
  // 极简主义：纯白表盘，无数字，细线指针
  minimal: {
    id: 'minimal', name: '极简',
    dialBackground: '#FAFAFA', outerRing: '#E0E0E0', innerRing: '#E0E0E0',
    hourHand: '#212121', minuteHand: '#424242', secondHand: '#FF5252',
    numbers: '#757575', tickMarks: '#BDBDBD', accent: '#FF5252',
    background: '#F5F5F5', foreground: '#212121',
    numberStyle: 'arabic',
  },
  // 罗马数字：米色羊皮纸，深棕色，罗马数字
  roman: {
    id: 'roman', name: '罗马',
    dialBackground: '#F4ECD8', outerRing: '#5C3D1E', innerRing: '#7A5230',
    hourHand: '#2C1A0E', minuteHand: '#4A2E18', secondHand: '#8B1A1A',
    numbers: '#3D2410', tickMarks: '#7A5230', accent: '#8B1A1A',
    background: '#EDE0C4', foreground: '#2C1A0E',
    numberStyle: 'roman',
  },
  // 复古大钟：深绿铜锈，金色指针，做旧感
  vintage: {
    id: 'vintage', name: '复古',
    dialBackground: '#2C3E2D', outerRing: '#B8860B', innerRing: '#8B6914',
    hourHand: '#DAA520', minuteHand: '#C8A000', secondHand: '#FF6347',
    numbers: '#DAA520', tickMarks: '#B8860B', accent: '#DAA520',
    background: '#1A2B1C', foreground: '#DAA520',
    numberStyle: 'arabic',
  },
  // 仿劳力士：黑色表盘，金色刻度，奢华感
  rolex: {
    id: 'rolex', name: '劳力士',
    dialBackground: '#0A0A0A', outerRing: '#C9A84C', innerRing: '#A07830',
    hourHand: '#C9A84C', minuteHand: '#E8C96A', secondHand: '#C9A84C',
    numbers: '#C9A84C', tickMarks: '#C9A84C', accent: '#C9A84C',
    background: '#050505', foreground: '#C9A84C',
    numberStyle: 'arabic',
  },
};

export function getTheme(themeId: ThemeId): ClockTheme {
  return THEMES[themeId] ?? THEMES.bauhaus;
}

export const ROMAN_NUMERALS: Record<number, string> = {
  1: 'I', 2: 'II', 3: 'III', 4: 'IV',
  5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII',
  9: 'IX', 10: 'X', 11: 'XI', 12: 'XII',
};
