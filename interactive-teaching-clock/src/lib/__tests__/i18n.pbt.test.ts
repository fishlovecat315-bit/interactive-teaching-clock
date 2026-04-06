/**
 * 属性测试：i18n 文本完整性
 * 属性9：keys(zh.json) === keys(en.json)，无缺失键
 */
import { describe, it, expect } from 'vitest';
import zh from '../../../messages/zh.json';
import en from '../../../messages/en.json';

function getAllKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, val]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      return getAllKeys(val as Record<string, unknown>, fullKey);
    }
    return [fullKey];
  });
}

describe('属性9：i18n 文本完整性', () => {
  it('zh.json 和 en.json 的键集合完全相同', () => {
    const zhKeys = getAllKeys(zh as Record<string, unknown>).sort();
    const enKeys = getAllKeys(en as Record<string, unknown>).sort();
    expect(zhKeys).toEqual(enKeys);
  });

  it('zh.json 中无缺失键（相对于 en.json）', () => {
    const zhKeys = new Set(getAllKeys(zh as Record<string, unknown>));
    const enKeys = getAllKeys(en as Record<string, unknown>);
    const missing = enKeys.filter((k) => !zhKeys.has(k));
    expect(missing).toEqual([]);
  });

  it('en.json 中无缺失键（相对于 zh.json）', () => {
    const enKeys = new Set(getAllKeys(en as Record<string, unknown>));
    const zhKeys = getAllKeys(zh as Record<string, unknown>);
    const missing = zhKeys.filter((k) => !enKeys.has(k));
    expect(missing).toEqual([]);
  });

  it('所有值均为非空字符串', () => {
    const checkValues = (obj: Record<string, unknown>, lang: string) => {
      for (const [key, val] of Object.entries(obj)) {
        if (typeof val === 'string') {
          expect(val.length, `${lang}.${key} should not be empty`).toBeGreaterThan(0);
        } else if (val !== null && typeof val === 'object') {
          checkValues(val as Record<string, unknown>, `${lang}.${key}`);
        }
      }
    };
    checkValues(zh as Record<string, unknown>, 'zh');
    checkValues(en as Record<string, unknown>, 'en');
  });
});
