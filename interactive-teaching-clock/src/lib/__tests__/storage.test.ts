/**
 * 单元测试：storage.ts
 * 验证需求 10.8、10.9
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  persistStyle,
  hydrateStyle,
  persistLang,
  hydrateLang,
  persistQuizHistory,
  hydrateQuizHistory,
} from '../storage';
import type { StyleConfig, PersistedQuizHistory } from '../../types/index';

const mockConfig: StyleConfig = {
  themeId: 'classic',
  customColors: {},
  showNumbers: true,
  showSecondHand: true,
  tickWeight: 'thin',
  numberSize: 20,
  hourFormat: '12',
  showDigitalDisplay: true,
};

describe('persistStyle / hydrateStyle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('写入后读取返回相同配置', () => {
    persistStyle(mockConfig);
    const result = hydrateStyle();
    expect(result).toEqual(mockConfig);
  });

  it('写入后 itc_theme 键存在', () => {
    persistStyle(mockConfig);
    expect(localStorage.getItem('itc_theme')).toBe('classic');
  });

  it('localStorage 为空时返回 null', () => {
    expect(hydrateStyle()).toBeNull();
  });

  it('localStorage 损坏时返回 null（不抛出）', () => {
    localStorage.setItem('itc_style', 'invalid-json{{{');
    expect(() => hydrateStyle()).not.toThrow();
    expect(hydrateStyle()).toBeNull();
  });

  it('localStorage.setItem 抛出时静默失败', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => persistStyle(mockConfig)).not.toThrow();
    spy.mockRestore();
  });
});

describe('persistLang / hydrateLang', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('写入后读取返回相同语言', () => {
    persistLang('en');
    expect(hydrateLang()).toBe('en');
  });

  it('未写入时返回 null', () => {
    expect(hydrateLang()).toBeNull();
  });
});

describe('persistQuizHistory / hydrateQuizHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const mockHistory: PersistedQuizHistory = {
    sessions: [],
    lastUpdated: 1234567890,
  };

  it('写入后读取返回相同历史', () => {
    persistQuizHistory(mockHistory);
    const result = hydrateQuizHistory();
    expect(result).toEqual(mockHistory);
  });

  it('未写入时返回 null', () => {
    expect(hydrateQuizHistory()).toBeNull();
  });
});
