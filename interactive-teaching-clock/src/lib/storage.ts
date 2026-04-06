import type { StyleConfig, StopwatchData, PersistedQuizHistory } from '../types/index';

// 7.1 写入样式配置
export function persistStyle(config: StyleConfig): void {
  try {
    localStorage.setItem('itc_theme', config.themeId);
    localStorage.setItem('itc_style', JSON.stringify(config));
  } catch { /* 静默失败 */ }
}

// 7.2 读取样式配置
export function hydrateStyle(): StyleConfig | null {
  try {
    const raw = localStorage.getItem('itc_style');
    return raw ? JSON.parse(raw) as StyleConfig : null;
  } catch { return null; }
}

// 7.3 语言持久化
export function persistLang(locale: string): void {
  try { localStorage.setItem('itc_lang', locale); } catch { /* 静默失败 */ }
}

export function hydrateLang(): string | null {
  try { return localStorage.getItem('itc_lang'); } catch { return null; }
}

// 7.4 测验历史持久化
export function persistQuizHistory(history: PersistedQuizHistory): void {
  try { localStorage.setItem('itc_quiz_history', JSON.stringify(history)); } catch { /* 静默失败 */ }
}

export function hydrateQuizHistory(): PersistedQuizHistory | null {
  try {
    const raw = localStorage.getItem('itc_quiz_history');
    return raw ? JSON.parse(raw) as PersistedQuizHistory : null;
  } catch { return null; }
}

// 7.5 计时器状态持久化
export function persistStopwatch(data: StopwatchData): void {
  try { localStorage.setItem('itc_stopwatch', JSON.stringify(data)); } catch { /* 静默失败 */ }
}

export function hydrateStopwatch(): StopwatchData | null {
  try {
    const raw = localStorage.getItem('itc_stopwatch');
    return raw ? JSON.parse(raw) as StopwatchData : null;
  } catch { return null; }
}
