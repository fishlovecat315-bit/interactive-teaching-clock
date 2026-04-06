/**
 * 属性测试：storage.ts
 * 属性6：样式配置序列化往返
 */
import { describe, it, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { persistStyle, hydrateStyle } from '../storage';

beforeEach(() => {
  localStorage.clear();
});

describe('属性6：样式配置序列化往返', () => {
  it('deserialize(serialize(config)) == config', () => {
    const themeIds = ['classic', 'monochrome', 'dark', 'rainbow', 'chalkboard', 'highcontrast'] as const;
    const tickWeights = ['thin', 'thick'] as const;
    const hourFormats = ['12', '24'] as const;

    fc.assert(
      fc.property(
        fc.record({
          themeId: fc.constantFrom(...themeIds),
          customColors: fc.constant({}),
          showNumbers: fc.boolean(),
          showSecondHand: fc.boolean(),
          tickWeight: fc.constantFrom(...tickWeights),
          numberSize: fc.integer({ min: 12, max: 32 }),
          hourFormat: fc.constantFrom(...hourFormats),
          showDigitalDisplay: fc.boolean(),
        }),
        (config) => {
          persistStyle(config);
          const recovered = hydrateStyle();
          return JSON.stringify(recovered) === JSON.stringify(config);
        }
      )
    );
  });
});
