# 实现计划：Interactive Teaching Clock

## 并行执行说明

本项目共分 9 个阶段，各阶段依赖关系如下：

```
阶段1（串行）→ 阶段2（大量并行）→ 阶段3（部分并行）→ 阶段4+5（并行）→ 阶段6 → 阶段7（并行）→ 阶段8（部分并行）→ 阶段9
```

### 阶段并行关系图

```
[阶段1: 项目初始化] ──→ [阶段2A: 工具函数库 clockMath]
                    ├──→ [阶段2B: 工具函数库 snapLogic]
                    ├──→ [阶段2C: 工具函数库 springPhysics]
                    ├──→ [阶段2D: 工具函数库 quizGenerator]
                    ├──→ [阶段2E: 工具函数库 storage]
                    ├──→ [阶段2F: 主题定义 themes.ts]
                    ├──→ [阶段2G: i18n 语言包]
                    └──→ [阶段2H: Zustand Stores]
                              ↓（全部完成后）
                    [阶段3: 时钟核心渲染（SVG层、Canvas层、Hooks 可并行）]
                              ↓
              ┌──────────────────────────────────┐
              ↓                                  ↓
    [阶段4: 教学模式（5个模式并行）]   [阶段5: 控制面板与样式系统（并行）]
              └──────────────────────────────────┘
                              ↓
                    [阶段6: 页面集成与 SEO]
                              ↓
              ┌───────────────────────┐
              ↓                       ↓
    [阶段7A: PWA 配置]     [阶段7B: 国际化集成]
              └───────────────────────┘
                              ↓
                    [阶段8: 测试（单元/PBT/E2E 部分并行）]
                              ↓
                    [阶段9: 性能优化与部署]
```


## 任务列表


### 第一阶段：基础设施（串行，必须最先完成）

- [x] 1. 项目初始化与基础配置
  - [x] 1.1 使用 `create-next-app` 初始化 Next.js 14 项目，启用 TypeScript、App Router、Tailwind CSS
    - 命令：`npx create-next-app@14 interactive-teaching-clock --typescript --tailwind --app`
    - _需求：需求16（性能）_
  - [x] 1.2 安装核心依赖：`zustand@4`、`framer-motion@10`、`next-intl@3`、`next-pwa@5`
    - 命令：`npm install zustand framer-motion next-intl next-pwa`
    - _需求：需求1、12、13、15_
  - [x] 1.3 安装测试依赖：`vitest`、`@testing-library/react`、`fast-check@3`、`playwright`
    - 命令：`npm install -D vitest @testing-library/react @vitejs/plugin-react fast-check @playwright/test`
    - _需求：正确性属性1–9_
  - [x] 1.4 配置 `next.config.js`：集成 `next-pwa`，配置 `withPWA` 包装，开发环境禁用 PWA
    - 参考设计文档 §7.1 的 `next.config.js` 配置
    - _需求：需求13_
  - [x] 1.5 配置 `tailwind.config.ts`：添加自定义颜色变量、字体大小、动画配置
    - _需求：需求10_
  - [x] 1.6 配置 `vitest.config.ts`：设置 jsdom 环境、路径别名 `@/`
    - _需求：测试策略_
  - [x] 1.7 创建项目目录结构：`src/components/clock/hooks/`、`src/components/modes/`、`src/components/controls/`、`src/stores/`、`src/lib/__tests__/`、`src/types/`、`messages/`、`e2e/`
    - 参考设计文档 §2.1 目录结构
    - _需求：架构设计_

- [x] 2. TypeScript 类型定义
  - [x] 2.1 在 `src/types/index.ts` 中定义 `ClockTime`、`HandAngles` 接口
    - 字段：`hours(0–11)`、`minutes(0–59)`、`seconds(0–59)`；`hourAngle`、`minuteAngle`、`secondAngle`（度，0–360）
    - _需求：需求1_
  - [x] 2.2 定义 `TeachingMode`、`ClockMode` 联合类型
    - `TeachingMode = 'time' | 'angle' | 'fraction' | 'quiz' | 'stopwatch' | 'none'`
    - `ClockMode = 'manual' | 'realtime' | 'autoplay'`
    - _需求：需求4–8_
  - [x] 2.3 定义 `ThemeId`、`ClockTheme`、`StyleConfig` 接口
    - 包含所有颜色字段、`showNumbers`、`tickWeight`、`hourFormat`、`showDigitalDisplay` 等
    - _需求：需求10_
  - [x] 2.4 定义 `QuizDifficulty`、`QuizQuestionType`、`QuizQuestion`、`QuizAttempt`、`QuizSession` 接口
    - _需求：需求7_
  - [x] 2.5 定义 `StopwatchState`、`StopwatchMode`、`StopwatchData` 接口
    - `StopwatchState = 'idle' | 'running' | 'paused' | 'finished'`
    - _需求：需求8_
  - [x] 2.6 定义 `PersistedQuizHistory` 接口，用于 localStorage 持久化
    - _需求：需求7.6_


---

### 第二阶段：基础模块（可大量并行）

- [x] 3. 工具函数库 — `src/lib/clockMath.ts` 【并行组 B — 可与任务 4、5、6、7、8、9 并行】
  - [x] 3.1 实现 `timeToAngles(h, m, s): HandAngles` — 时间转角度
    - 公式：`minuteAngle = (m/60)*360 + (s/60)*6`；`hourAngle = ((h%12)/12)*360 + (m/60)*30 + (s/3600)*0.5`
    - _需求：需求1.6，属性1_
  - [x] 3.2 实现 `minuteAngleToMinutes(angle): number` — 分针角度转分钟数
    - `Math.round((angle / 360) * 60) % 60`
    - _需求：需求1.6，属性1_
  - [x] 3.3 实现 `hourAngleToHours(angle): number` — 时针角度转小时数
    - `Math.floor((angle / 360) * 12) % 12`
    - _需求：需求1.6，属性1_
  - [x] 3.4 实现 `calcElapsed(t1, t2): { hours, minutes }` — 经过时间计算，处理跨日情况
    - 若 `diff < 0` 则 `diff += 24 * 60`，结果始终非负
    - _需求：需求4.5、4.6，属性4_
  - [x] 3.5 实现 `sectorPath(cx, cy, r, startDeg, endDeg): string` — SVG 扇形路径生成
    - 使用 `largeArc` 标志处理超过180°的扇形
    - _需求：需求4.3、6.1_
  - [x] 3.6 实现 `polarToCartesian(cx, cy, r, deg): { x, y }` — 极坐标转笛卡尔坐标
    - _需求：需求4.3、5.3_
  - [x] 3.7 实现 `gcd(a, b): number` — 最大公约数（辗转相除法）
    - _需求：需求6.3，属性2_
  - [x] 3.8 实现 `calcFractions(minutes): { raw, simplified, mixed, percent }` — 分数计算
    - 返回未化简、最简、带分数、百分比四种形式
    - _需求：需求6.3，属性2_
  - [x] 3.9 实现 `handAngle(hourAngle, minuteAngle): number` — 时针与分针夹角（0–180°）
    - `Math.min(diff, 360 - diff)`
    - _需求：需求5.2，属性3_
  - [ ]* 3.10 为 `clockMath.ts` 编写单元测试（`src/lib/__tests__/clockMath.test.ts`）
    - 测试具体时间值：3:00 → 时针90°，分针0°；12:30 → 时针195°，分针180°
    - 测试边界值：0:00、11:59、跨日经过时间
    - _需求：需求1.6，属性1、3、4_

- [x] 4. 工具函数库 — `src/lib/snapLogic.ts` 【并行组 B — 可与任务 3、5、6、7、8、9 并行】
  - [x] 4.1 实现 `snapToMinute(angle): number` — 将角度吸附到最近分钟刻度（每6°一格）
    - `Math.round(angle / 6) * 6 % 360`，保证幂等性
    - _需求：需求1.10，属性7_
  - [x] 4.2 实现 `snapToFiveMinutes(angle): number` — 吸附到5分钟刻度（每30°一格）
    - _需求：需求7.9_
  - [x] 4.3 实现 `snapToHour(angle): number` — 吸附到整点刻度（每30°一格，分针）
    - _需求：需求7.8_
  - [ ]* 4.4 为 `snapLogic.ts` 编写属性测试（`src/lib/__tests__/snapLogic.pbt.ts`）
    - **属性7：吸附幂等性** — `snap(snap(θ)) === snap(θ)` 对任意 θ ∈ [0, 360) 成立
    - **验证：需求属性7**

- [x] 5. 工具函数库 — `src/lib/springPhysics.ts` 【并行组 B — 可与任务 3、4、6、7、8、9 并行】
  - [x] 5.1 实现 `startInertia(state, onUpdate)` — 惯性滑动物理模型
    - 摩擦系数 `INERTIA_FRICTION = 0.92`，停止阈值 `INERTIA_MIN_VELOCITY = 0.1`
    - 使用 `requestAnimationFrame` 驱动，每帧衰减速度
    - _需求：需求1.6_
  - [x] 5.2 实现 `springToAngle(from, to, onUpdate)` — Framer Motion spring 弹性动画封装
    - 配置：`stiffness: 200, damping: 20, mass: 1`，预期时长 300–500ms
    - _需求：需求9.1、10.7_

- [x] 6. 工具函数库 — `src/lib/quizGenerator.ts` 【并行组 B — 可与任务 3、4、5、7、8、9 并行】
  - [x] 6.1 实现 `generateQuestion(difficulty, type): QuizQuestion` — 题目生成
    - `hour` 难度：minutes=0；`five-minutes`：minutes 为 0–55 的5倍数；`any`：minutes 为 0–59 任意值
    - 使用 `crypto.randomUUID()` 生成题目 ID
    - _需求：需求7.1、7.8、7.9、7.10_
  - [x] 6.2 实现 `validateAnswer(target, answered): boolean` — 答案验证（±1分钟容差）
    - 处理跨12小时边界：`diff <= 1 || diff >= 719`
    - _需求：需求7.2、7.3、7.4_
  - [x] 6.3 实现防重复逻辑：记录上次生成的时间，确保连续两次不相同
    - _需求：需求9.4，属性5_
  - [ ]* 6.4 为 `quizGenerator.ts` 编写属性测试（`src/lib/__tests__/quizGenerator.pbt.ts`）
    - **属性5：随机时间无重复性** — 连续两次生成结果不相同
    - **验证：需求属性5**

- [x] 7. 工具函数库 — `src/lib/storage.ts` 【并行组 B — 可与任务 3、4、5、6、8、9 并行】
  - [x] 7.1 实现 `persistStyle(config: StyleConfig): void` — 写入 `itc_theme` 和 `itc_style`，静默捕获异常
    - _需求：需求10.8、10.9_
  - [x] 7.2 实现 `hydrateStyle(): StyleConfig | null` — 读取样式配置，失败返回 null
    - _需求：需求10.8、10.9_
  - [x] 7.3 实现 `persistLang(locale: string): void` 和 `hydrateLang(): string | null`
    - 键名：`itc_lang`
    - _需求：需求15_
  - [x] 7.4 实现 `persistQuizHistory(history: PersistedQuizHistory): void` 和 `hydrateQuizHistory()`
    - 键名：`itc_quiz_history`
    - _需求：需求7.6_
  - [x] 7.5 实现 `persistStopwatch(data: StopwatchData): void` 和 `hydrateStopwatch()`
    - 键名：`itc_stopwatch`
    - _需求：需求8_
  - [ ]* 7.6 为 `storage.ts` 编写属性测试（`src/lib/__tests__/storage.pbt.ts`）
    - **属性6：样式配置序列化往返** — `deserialize(serialize(config)) == config` 对任意合法 config 成立
    - **验证：需求属性6**

- [x] 8. 主题定义 — `src/lib/themes.ts` 【并行组 B — 可与任务 3、4、5、6、7、9 并行】
  - [x] 8.1 定义 `THEMES` 常量，包含6套完整主题色值：`classic`（经典课堂）、`monochrome`（简约黑白）、`dark`（夜间模式）、`rainbow`（彩虹儿童）、`chalkboard`（粉笔黑板）、`highcontrast`（高对比度）
    - 每套主题包含：`dialBackground`、`outerRing`、`innerRing`、`hourHand`、`minuteHand`、`secondHand`、`numbers`、`tickMarks`、`accent`、`background`
    - 参考设计文档 §6.3 的完整色值
    - _需求：需求10.6_
  - [x] 8.2 实现 `getTheme(themeId: ThemeId): ClockTheme` — 获取主题，不存在时返回 `classic`
    - _需求：需求10.7_

- [x] 9. i18n 语言包 【并行组 B — 可与任务 3、4、5、6、7、8 并行】
  - [x] 9.1 创建 `messages/zh.json`，包含所有中文翻译键：`common`、`modes`、`time`、`quiz`、`style`、`stopwatch`、`angle`、`fraction`、`controls`、`errors` 等命名空间
    - 参考设计文档 §9.2 的键结构
    - _需求：需求15，属性9_
  - [x] 9.2 创建 `messages/en.json`，键集合与 `zh.json` 完全相同，填写对应英文翻译
    - 确保无缺失键，两个文件键集合完全对应
    - _需求：需求15，属性9_
  - [x] 9.3 创建 `src/i18n.ts`，配置 `next-intl` 支持的语言列表 `['zh', 'en']` 和默认语言
    - _需求：需求15.1_


- [x] 10. Zustand Stores 实现 【并行组 B — 可与任务 3、4、5、6、7、8 并行，依赖任务2】
  - [x] 10.1 实现 `src/stores/clockStore.ts`
    - 状态：`time: ClockTime`、`angles: HandAngles`、`mode: ClockMode`、`teachingMode: TeachingMode`、`snapEnabled: boolean`
    - Actions：`setTime`、`setAngle`、`setMode`、`setTeachingMode`、`toggleSnap`、`randomize`、`reset`
    - `randomize` 需保证连续两次不相同（参考 quizGenerator 防重复逻辑）
    - _需求：需求1.6、3、9，属性5_
  - [x] 10.2 实现 `src/stores/styleStore.ts`
    - 状态：`config: StyleConfig`、`activeTheme: ClockTheme`
    - Actions：`applyTheme`、`updateCustomColor`、`updateConfig`、`persist`（写 localStorage）、`hydrate`（读 localStorage）
    - 初始化时调用 `hydrate()`，失败时回退默认主题 `classic`
    - _需求：需求10，属性6_
  - [x] 10.3 实现 `src/stores/quizStore.ts`
    - 状态：`currentQuestion`、`currentSession`、`wrongCount`、`showHint`
    - Actions：`startSession`、`generateQuestion`、`submitAnswer`（返回 boolean）、`nextQuestion`、`endSession`、`persistHistory`
    - `submitAnswer` 调用 `validateAnswer`，连续错2次设置 `showHint = true`
    - _需求：需求7_
  - [x] 10.4 实现 `src/stores/stopwatchStore.ts`
    - 状态：`data: StopwatchData`
    - Actions：`start`、`pause`、`reset`、`setTarget`、`switchMode`、`tick`
    - `tick` 实现状态机转换逻辑（参考设计文档 §5.5）
    - _需求：需求8，属性8_
  - [x] 10.5 实现 `src/stores/uiStore.ts`
    - 状态：`isFullscreen`、`isDrawerOpen`、`activePanel`、`locale`
    - Actions：`toggleFullscreen`（调用 Fullscreen API）、`toggleDrawer`、`setActivePanel`、`setLocale`
    - _需求：需求11、12.5、15_

---

### 第三阶段：时钟核心渲染（依赖第二阶段全部完成）

- [x] 11. SVG 表盘层 — `src/components/clock/ClockSVGLayer.tsx` 【并行组 C — 可与任务 12、13 并行】
  - [x] 11.1 实现外圈 `<circle r=190>` 和表盘背景 `<circle r=180>`，颜色从 `activeTheme` 读取
    - _需求：需求1.2、1.4_
  - [x] 11.2 实现60个分钟刻度线和12个小时刻度线
    - 分钟刻度：`R_tick_min_inner=172` 到 `R_tick_min_outer=180`
    - 小时刻度：`R_tick_hr_inner=162` 到 `R_tick_hr_outer=180`，更粗（`tickWeight` 配置）
    - _需求：需求1.4_
  - [x] 11.3 实现1–12数字标注，位于 `R_number=155` 半径处，`text-anchor="middle"`，颜色和大小可配置
    - 支持 `showNumbers` 开关
    - _需求：需求1.5、10.3_
  - [x] 11.4 实现教学模式叠加层（条件渲染）：Time Mode 扇形 `<path>` + 进度条 `<rect>`
    - 扇形：从0°（12点）到 `minuteAngle`，使用 `sectorPath` 函数，`accent` 色透明度0.3
    - 进度条：宽度 = `minutes/60 * 100%`
    - _需求：需求4.3、4.4_
  - [x] 11.5 实现 Angle Mode 叠加层：量角器半圆 SVG（半径160，半透明白色）+ 两条弧线
    - 弧线1：从0°到 `minuteAngle`（顺时针）；弧线2：时针到分针夹角
    - _需求：需求5.1、5.3_
  - [x] 11.6 实现 Fraction Mode 叠加层：从0°到 `minuteAngle` 的扇形，支持 Framer Motion 路径动画
    - _需求：需求6.1、6.2_
  - [x] 11.7 实现 Stopwatch Mode 叠加层：扇形可视化，颜色随剩余时间变化（绿→黄→红）
    - _需求：需求8.7_

- [x] 12. Canvas 指针层 — `src/components/clock/ClockCanvasLayer.tsx` 【并行组 C — 可与任务 11、13 并行】
  - [x] 12.1 实现 Canvas 初始化：`devicePixelRatio` 适配高清屏，`canvas.width = 400 * dpr`
    - _需求：需求1.2、16.3_
  - [x] 12.2 实现 `drawHand(ctx, angleDeg, length, width, color, cx, cy)` 函数
    - 角度转换：`rad = (angleDeg - 90) * (Math.PI / 180)`
    - `lineCap = 'round'`
    - _需求：需求1.3_
  - [x] 12.3 实现 `renderFrame(ctx, angles, theme)` — 绘制时针、分针、秒针和中心圆点
    - 时针：`length=100, width=8`；分针：`length=135, width=5`；秒针：`length=150, width=2`
    - _需求：需求1.3、1.9_
  - [x] 12.4 实现脏标记机制：仅在角度变化时触发重绘，避免无效 `clearRect`
    - _需求：需求16.3、16.6_
  - [x] 12.5 使用 `requestAnimationFrame` 驱动渲染循环，目标 ≥ 60fps
    - _需求：需求1.9、16.3_

- [x] 13. 拖拽与交互 Hooks 【并行组 C — 可与任务 11、12 并行】
  - [x] 13.1 实现 `src/components/clock/hooks/useDrag.ts`
    - 同时支持 `MouseEvent` 和 `TouchEvent`
    - 实现 `getAngleFromEvent(event, centerX, centerY): number`（`atan2` 转0–360°）
    - 触摸响应延迟 ≤ 16ms（使用 `passive: false` 阻止默认滚动）
    - 集成惯性滑动：手指离开后调用 `startInertia`
    - _需求：需求1.6、1.7、1.8_
  - [x] 13.2 实现 `src/components/clock/hooks/useSnap.ts`
    - 根据 `clockStore.snapEnabled` 决定是否执行吸附
    - 吸附后触发 `springToAngle` 弹性动画
    - _需求：需求1.10_
  - [x] 13.3 实现 `src/components/clock/hooks/useSpringAnim.ts`
    - 封装 Framer Motion `animate` + spring 配置（`stiffness: 200, damping: 20`）
    - 提供 `animateTo(from, to, onUpdate)` 接口
    - _需求：需求9.1、10.7_

- [x] 14. 数字时钟显示 — `src/components/clock/DigitalDisplay.tsx` 【并行组 C — 可与任务 11、12、13 并行】
  - [x] 14.1 实现数字时间显示，格式 `HH:MM:SS`，字体大小 ≥ 32px
    - _需求：需求2.1、2.6_
  - [x] 14.2 支持12小时制（显示 AM/PM 或 上午/下午）和24小时制切换
    - 调用 `formatTime(time, locale, format)` 函数
    - _需求：需求2.2、2.3、15.4_
  - [x] 14.3 支持 `showDigitalDisplay` 开关，隐藏时不影响模拟时钟
    - _需求：需求2.5_
  - [x] 14.4 指针拖动时 ≤ 16ms 内同步更新（通过 Zustand selector 订阅 `angles`）
    - _需求：需求2.4_

- [x] 15. 时钟容器 — `src/components/clock/ClockContainer.tsx`
  - [x] 15.1 实现 SVG 层（`z-index: 1`）和 Canvas 层（`z-index: 2`）的 `position: absolute` 叠加布局
    - SVG `viewBox="0 0 400 400"`，Canvas 同尺寸覆盖
    - _需求：需求1.2_
  - [x] 15.2 实现响应式缩放：移动端时钟直径 ≥ 屏幕宽度80%，使用 CSS `aspect-ratio: 1` + `width: 100%`
    - _需求：需求1.11_
  - [x] 15.3 集成 `useDrag`、`useSnap`、`useSpringAnim` hooks，将拖拽事件绑定到 Canvas 层
    - _需求：需求1.6_
  - [x] 15.4 实现 Real Time 模式：`setInterval(1000)` 同步系统时间，激活时禁用拖拽
    - 系统时间获取失败时显示错误提示并回退手动模式
    - _需求：需求3_
  - [x] 15.5 实现 Auto Play 模式：每秒推进1秒，显示暂停按钮
    - _需求：需求12.3、12.4_


---

### 第四阶段：教学模式（依赖第三阶段，各模式可并行）

- [x] 16. Time Mode — `src/components/modes/TimeMode.tsx` 【并行组 D — 可与任务 17、18、19、20 并行】
  - [x] 16.1 实现时钟上方文字说明：显示"X小时 Y分钟"（中文）或"X hour(s) Y minute(s)"（英文）
    - 使用 `useTranslations('time')` 获取 i18n 文本
    - _需求：需求4.1、4.2_
  - [x] 16.2 触发 SVG 层渲染扇形填充（从12点到分针，`accent` 色透明度0.3）
    - 通过 `clockStore.teachingMode === 'time'` 条件控制 `ClockSVGLayer` 渲染
    - _需求：需求4.3_
  - [x] 16.3 实现时钟下方水平进度条：宽度 = `minutes/60 * 100%`，带过渡动画
    - _需求：需求4.4_
  - [x] 16.4 实现经过时间计算展示：用户设置起始时间后，拖动分针显示经过分钟数和小时数
    - 调用 `calcElapsed(t1, t2)`，处理跨日情况
    - _需求：需求4.5、4.6_

- [x] 17. Angle Mode — `src/components/modes/AngleMode.tsx` 【并行组 D — 可与任务 16、18、19、20 并行】
  - [x] 17.1 触发 SVG 层渲染量角器（半圆，半径160，半透明白色，0°–180°刻度）
    - _需求：需求5.1_
  - [x] 17.2 触发 SVG 层渲染两条弧线：弧线1（0°到分针，`accent1` 色）、弧线2（时针到分针夹角，`accent2` 色）
    - _需求：需求5.3_
  - [x] 17.3 实现右侧角度数值面板：显示两个角度值，精确到0.1°
    - 调用 `handAngle(hourAngle, minuteAngle)` 计算夹角
    - 拖动时 ≤ 16ms 内更新
    - _需求：需求5.2、5.4、5.6_

- [x] 18. Fraction Mode — `src/components/modes/FractionMode.tsx` 【并行组 D — 可与任务 16、17、19、20 并行】
  - [x] 18.1 触发 SVG 层渲染扇形，集成 Framer Motion 路径动画（过渡时间 ≤ 100ms）
    - _需求：需求6.1、6.2_
  - [x] 18.2 实现右侧分数显示面板：垂直排列四行（未化简 → 最简 → 带分数 → 百分比）
    - 调用 `calcFractions(minutes)` 获取四种形式
    - _需求：需求6.3_
  - [x] 18.3 处理边界值：分针在0分时显示 `0/60 = 0`，60分时显示 `60/60 = 1`
    - _需求：需求6.4_

- [x] 19. Quiz Mode — `src/components/modes/QuizMode.tsx` 【并行组 D — 可与任务 16、17、18、20 并行】
  - [x] 19.1 实现题目展示区：显示"请将时钟拨到 HH:MM"，进入模式时自动生成第一题
    - 调用 `quizStore.startSession` + `generateQuestion`
    - _需求：需求7.1_
  - [x] 19.2 实现 `src/components/controls/NumericKeyboard.tsx` — 数字键盘组件
    - 布局：3×4 网格，0–9 数字键 + 退格键 + 确认键，每键最小 44×44px
    - _需求：需求7，12.7_
  - [x] 19.3 实现答案提交逻辑：调用 `quizStore.submitAnswer`，触发正确/错误反馈动效
    - 正确：绿色光晕 + 对勾图标，持续1.5s（Framer Motion）
    - 错误：红色抖动动画（shake），持续0.5s
    - _需求：需求7.2、7.3、7.4_
  - [x] 19.4 实现连续错2次后的提示：高亮目标位置（半透明绿色指针叠加）
    - 通过 `quizStore.showHint` 控制
    - _需求：需求7.5_
  - [x] 19.5 实现成绩统计展示：显示本次会话答题次数和正确率
    - _需求：需求7.6_
  - [x] 19.6 实现"下一题"按钮：调用 `quizStore.nextQuestion`，重置指针到12:00
    - _需求：需求7.7_
  - [x] 19.7 实现难度选择 UI：三个按钮（整点/5分钟/任意），切换时重新开始会话
    - _需求：需求7.8、7.9、7.10_
  - [ ]* 19.8 为 `QuizMode` 编写组件单元测试（`src/components/__tests__/QuizMode.test.tsx`）
    - 测试题目生成、答案验证、反馈动效触发、成绩统计更新
    - _需求：需求7_

- [x] 20. Stopwatch Mode — `src/components/modes/StopwatchMode.tsx` 【并行组 D — 可与任务 16、17、18、19 并行】
  - [x] 20.1 实现正计时（秒表）模式：从00:00开始，每秒 `stopwatchStore.tick()`
    - 使用 `setInterval(1000)` 驱动，组件卸载时清除
    - _需求：需求8.1、8.3_
  - [x] 20.2 实现倒计时模式：数字输入框设置目标时长（0–99分钟），实时更新 `targetSeconds`
    - 同时支持拖动分针设置：`targetSeconds = minuteAngle / 360 * 3600`
    - _需求：需求8.2_
  - [x] 20.3 实现开始/暂停/重置按钮，调用对应 store actions
    - _需求：需求8.3、8.4、8.5_
  - [x] 20.4 触发 SVG 层渲染扇形可视化：秒表模式从0°到已过时间比例；倒计时模式颜色随剩余时间变化
    - _需求：需求8.7_
  - [x] 20.5 实现倒计时归零动效：播放视觉提示（Framer Motion 脉冲动画）+ 显示"时间到"文字
    - _需求：需求8.6_
  - [x] 20.6 `Digital_Display` 同步显示当前计时值（通过 `stopwatchStore.data` 订阅）
    - _需求：需求8.8_
  - [ ]* 20.7 为 `stopwatchStore` 编写属性测试（`src/lib/__tests__/stopwatch.pbt.ts`）
    - **属性8：计时器状态机不变量** — 倒计时归零后 `elapsedSeconds ≤ targetSeconds`，暂停恢复后累计时间正确
    - **验证：需求属性8**


---

### 第五阶段：控制面板与样式系统（依赖第三阶段，可与第四阶段并行）

- [x] 21. 模式选择器 — `src/components/controls/ModeSelector.tsx` 【并行组 E — 可与任务 22、23、24、25、26、27 并行】
  - [x] 21.1 实现5个模式图标按钮（Time/Angle/Fraction/Quiz/Stopwatch），最小点击区域 44×44px
    - 当前激活模式高亮显示
    - _需求：需求12.6、12.7_
  - [x] 21.2 点击按钮调用 `clockStore.setTeachingMode`，模式切换动画 ≤ 300ms
    - _需求：需求12.6_

- [x] 22. 桌面端控制面板 — `src/components/controls/ControlPanel.tsx` 【并行组 E — 可与任务 21、23、24、25、26、27 并行】
  - [x] 22.1 实现面板布局：时钟右侧，固定宽度280px，垂直滚动，分区：模式选择 → 时钟控制 → 样式配置
    - _需求：需求12_
  - [x] 22.2 实现"实时时间"开关：调用 `clockStore.setMode('realtime')`
    - _需求：需求3、12.1_
  - [x] 22.3 实现"重置"按钮：调用 `clockStore.reset()`，时针分针归12:00，秒针归0
    - _需求：需求12.2_
  - [x] 22.4 实现"自动播放"按钮：调用 `clockStore.setMode('autoplay')`，激活时显示暂停按钮
    - _需求：需求12.3、12.4_
  - [x] 22.5 实现"吸附分钟"开关：调用 `clockStore.toggleSnap()`
    - _需求：需求1.10、12.1_
  - [x] 22.6 实现"随机生成"骰子按钮：调用 `clockStore.randomize()`，触发弹性动画过渡
    - 200ms 内完成动画，保证连续两次不相同
    - _需求：需求9_

- [x] 23. 移动端底部抽屉 — `src/components/controls/BottomDrawer.tsx` 【并行组 E — 可与任务 21、22、24、25、26、27 并行】
  - [x] 23.1 实现常驻底部"控制"按钮（高度44px，全宽），点击触发抽屉
    - _需求：需求12.5_
  - [x] 23.2 实现上滑手势检测：`touchstart` + `touchmove`，上滑距离 > 50px 触发打开
    - _需求：需求12.5_
  - [x] 23.3 实现 Framer Motion 抽屉动画：`AnimatePresence` + `y: '100%' → y: 0`，spring 动画
    - _需求：需求12.5_
  - [x] 23.4 抽屉内容复用 `ControlPanel` 的控制区域，不遮挡时钟主体
    - _需求：需求12.5_

- [x] 24. 样式配置面板 — `src/components/controls/StylePanel.tsx` 【并行组 E — 可与任务 21、22、23、25、26、27 并行】
  - [x] 24.1 实现6套主题色块选择：点击调用 `styleStore.applyTheme`，200ms 内应用全部样式
    - _需求：需求10.6、10.7_
  - [x] 24.2 实现自定义颜色选择器：时针/分针/秒针/表盘背景/外圈/数字颜色独立配置
    - 使用 `<input type="color">` 原生颜色选择器，调用 `styleStore.updateCustomColor`
    - _需求：需求10.1、10.2、10.3_
  - [x] 24.3 实现刻度线粗细切换（细/粗）和数字显示开关
    - _需求：需求10.4、1.5_
  - [x] 24.4 实现12/24小时制切换和数字时钟显示开关
    - _需求：需求2.2、2.3、2.5_
  - [x] 24.5 样式修改后 ≤ 100ms 内实时预览，自动调用 `styleStore.persist()` 持久化
    - _需求：需求10.5、10.8_

- [x] 25. 全屏模式 【并行组 E — 可与任务 21、22、23、24、26、27 并行】
  - [x] 25.1 实现全屏按钮：调用 `document.documentElement.requestFullscreen()`
    - _需求：需求11.1_
  - [x] 25.2 全屏时自动缩放时钟填充屏幕，监听 `resize` 事件，200ms 内重新计算尺寸
    - _需求：需求11.2、11.5_
  - [x] 25.3 实现退出全屏：ESC 键或退出按钮，恢复原始布局
    - _需求：需求11.3_
  - [x] 25.4 不支持全屏 API 时显示提示信息
    - _需求：需求11.4_

- [x] 26. 实时时间模式与随机生成 【并行组 E — 可与任务 21、22、23、24、25、27 并行】
  - [x] 26.1 实现实时时间同步：`setInterval(1000)` 读取 `new Date()`，误差 ≤ 100ms
    - 激活时禁用拖拽（`useDrag` 检查 `clockStore.mode === 'realtime'`）
    - _需求：需求3.1、3.2_
  - [x] 26.2 实现随机时间生成：骰子按钮点击后，通过 `springToAngle` 弹性动画过渡到新时间
    - 200ms 内完成，均匀分布在 [0, 720) 分钟范围
    - _需求：需求9.1、9.2、9.3_

- [x] 27. 语言切换组件 — `src/components/ui/LanguageSwitcher.tsx` 【并行组 E — 可与任务 21、22、23、24、25、26 并行】
  - [x] 27.1 实现语言切换按钮（右上角常驻），显示"EN"或"中文"
    - 点击调用 `router.replace('/${nextLocale}')`，更新 `uiStore.locale` 和 `itc_lang`
    - _需求：需求15.3、15.6_

---

### 第六阶段：页面集成与 SEO（依赖第四、五阶段）

- [x] 28. 主页面组装 — `src/app/[locale]/page.tsx`
  - [x] 28.1 组装所有组件：`ClockContainer` + `ControlPanel`（桌面）/ `BottomDrawer`（移动端）+ `ModeSelector`
    - 使用 CSS Grid 或 Flexbox 实现桌面端左右布局、移动端单列布局
    - _需求：需求12_
  - [x] 28.2 集成教学模式动态导入（`next/dynamic`，`ssr: false`）
    - `TimeMode`、`AngleMode`、`FractionMode`、`QuizMode`、`StopwatchMode` 按需加载
    - _需求：需求16.2_
  - [x] 28.3 实现 `generateStaticParams` 返回 `[{ locale: 'zh' }, { locale: 'en' }]`
    - _需求：需求14.5_
  - [x] 28.4 在页面加载时初始化 stores：`styleStore.hydrate()`、`uiStore.setLocale`
    - _需求：需求10.8、15.1_

- [x] 29. Next.js 布局与 SEO — `src/app/[locale]/layout.tsx`
  - [x] 29.1 实现 `generateMetadata`：title、description、keywords、canonical URL、alternates
    - _需求：需求14.1_
  - [x] 29.2 实现 Open Graph 标签：title、description、url、siteName、images（1200×630）、locale
    - _需求：需求14.2_
  - [x] 29.3 注入 Schema.org 结构化数据（`<script type="application/ld+json">`）
    - `@type: WebApplication`，`applicationCategory: EducationalApplication`
    - _需求：需求14.7_
  - [x] 29.4 使用语义化 HTML 标签：`<header>`、`<main>`、`<nav>`、`<section>`
    - _需求：需求14.3_
  - [x] 29.5 集成 `next-intl` Provider，包裹子组件
    - _需求：需求15_

- [x] 30. sitemap.xml 与 robots.txt
  - [x] 30.1 创建 `src/app/sitemap.ts`，生成包含 `/zh` 和 `/en` 路由的 sitemap
    - _需求：需求14.4_
  - [x] 30.2 创建 `public/robots.txt`，配置 `Allow: /` 和 `Sitemap` 指向
    - _需求：需求14.4_

---

### 第七阶段：PWA 与国际化（依赖第六阶段，可并行）

- [x] 31. PWA 配置 【并行组 F — 可与任务 32 并行】
  - [x] 31.1 创建 `public/manifest.json`，包含应用名称、图标（8种尺寸）、主题色、启动画面配置
    - 参考设计文档 §7.3 的完整配置
    - _需求：需求13.3、13.4_
  - [x] 31.2 准备 PWA 图标资源：在 `public/icons/` 下放置8种尺寸 PNG（72/96/128/144/152/192/384/512），192 和 512 提供 maskable 版本
    - _需求：需求13.4_
  - [x] 31.3 验证 `next-pwa` 配置：`CacheFirst` 策略缓存 JS/CSS/字体/图标，`NetworkFirst` 缓存 HTML
    - _需求：需求13.1、13.2_
  - [x] 31.4 验证 Service Worker 静默更新逻辑（`skipWaiting: true`）
    - _需求：需求13.5、13.6_

- [x] 32. 国际化集成 【并行组 F — 可与任务 31 并行】
  - [x] 32.1 配置 `next-intl` 路由：`middleware.ts` 处理语言检测和重定向，根据浏览器语言自动选择
    - _需求：需求15.1_
  - [x] 32.2 验证所有组件使用 `useTranslations` 获取文本，无硬编码字符串
    - _需求：需求15.5_
  - [x] 32.3 验证语言切换 ≤ 200ms 内更新所有界面文字，不刷新页面
    - _需求：需求15.3_
  - [x] 32.4 验证时间格式本地化：中文显示"上午/下午"，英文显示"AM/PM"
    - _需求：需求15.4_


---

### 第八阶段：测试（依赖各阶段，部分可并行）

- [x] 33. 检查点 — 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户反馈。

- [x] 34. 工具函数单元测试 【并行组 G — 可与任务 35 并行】
  - [x] 34.1 完善 `src/lib/__tests__/clockMath.test.ts` 单元测试
    - 测试 `timeToAngles`：3:00 → 时针90°，分针0°；12:30 → 时针195°，分针180°；6:00 → 时针180°
    - 测试 `calcElapsed` 边界：跨日情况（t2 < t1）、结果非负
    - 测试 `calcFractions` 边界：0分、15分（1/4）、30分（1/2）、45分（3/4）
    - _需求：需求1.6、4.5、6.3_
  - [x] 34.2 完善 `src/lib/__tests__/snapLogic.test.ts` 单元测试
    - 测试 `snapToMinute`：0°→0°，3°→0°，4°→6°，180°→180°
    - _需求：需求1.10_
  - [ ]* 34.3 为 `quizGenerator` 编写单元测试
    - 测试各难度级别生成的时间符合约束
    - 测试 `validateAnswer` 边界：误差恰好1分钟、跨12小时边界
    - _需求：需求7_
  - [ ]* 34.4 为 `storage.ts` 编写单元测试（mock localStorage）
    - 测试读写成功路径和失败回退路径
    - _需求：需求10.8、10.9_

- [x] 35. 属性测试（PBT）— fast-check 【并行组 G — 可与任务 34 并行】
  - [ ]* 35.1 实现属性测试：属性1 — 时间与角度往返转换（`src/lib/__tests__/clockMath.pbt.ts`）
    - `fc.property(fc.integer({min:0,max:11}), fc.integer({min:0,max:59}), (h,m) => ...)`
    - 验证 `angle_to_time(time_to_angle(h, m)) ≈ (h, m)`，误差 ≤ 0.5分钟
    - **属性1：时间与角度往返转换**
    - **验证：需求属性1**
  - [ ]* 35.2 实现属性测试：属性2 — 分数化简正确性（`src/lib/__tests__/fractionMath.pbt.ts`）
    - 验证 `gcd(p, q) === 1`，化简幂等性 `simplify(simplify(m/60)) == simplify(m/60)`
    - **属性2：分数化简综合正确性**
    - **验证：需求属性2**
  - [ ]* 35.3 实现属性测试：属性3 — 角度范围约束（`src/lib/__tests__/clockMath.pbt.ts`）
    - 验证分针角度 ∈ [0°, 360°)，夹角 ∈ [0°, 180°]
    - **属性3：角度计算范围约束**
    - **验证：需求属性3**
  - [ ]* 35.4 实现属性测试：属性4 — 经过时间计算正确性（`src/lib/__tests__/clockMath.pbt.ts`）
    - 验证跨日情况结果非负，与直接计算一致
    - **属性4：经过时间计算正确性**
    - **验证：需求属性4**
  - [ ]* 35.5 实现属性测试：属性5 — 随机时间无重复性（`src/lib/__tests__/quizGenerator.pbt.ts`）
    - 验证连续两次生成结果不相同
    - **属性5：随机时间无重复性**
    - **验证：需求属性5**
  - [ ]* 35.6 实现属性测试：属性6 — 样式配置序列化往返（`src/lib/__tests__/storage.pbt.ts`）
    - 验证 `deserialize(serialize(config)) == config`
    - **属性6：样式配置序列化往返**
    - **验证：需求属性6**
  - [ ]* 35.7 实现属性测试：属性7 — 吸附幂等性（`src/lib/__tests__/snapLogic.pbt.ts`）
    - 验证 `snap(snap(θ)) === snap(θ)` 对任意 θ ∈ [0, 360) 成立
    - **属性7：吸附幂等性**
    - **验证：需求属性7**
  - [ ]* 35.8 实现属性测试：属性8 — 计时器状态机不变量（`src/lib/__tests__/stopwatch.pbt.ts`）
    - 验证倒计时归零后 `elapsedSeconds ≤ targetSeconds`，暂停恢复后累计时间正确
    - **属性8：计时器状态机不变量**
    - **验证：需求属性8**
  - [ ]* 35.9 实现属性测试：属性9 — i18n 文本完整性（`src/lib/__tests__/i18n.pbt.ts`）
    - 验证 `keys(zh.json) === keys(en.json)`，无缺失键
    - **属性9：i18n 文本完整性**
    - **验证：需求属性9**

- [ ] 36. 组件单元测试 【并行组 G — 可与任务 34、35 并行】
  - [ ]* 36.1 为 `ClockContainer` 编写组件测试（`src/components/__tests__/ClockContainer.test.tsx`）
    - 测试拖拽事件触发后 `clockStore` 状态更新
    - 测试 Real Time 模式下拖拽被禁用
    - _需求：需求1.6、3.2_
  - [ ]* 36.2 完善 `QuizMode` 组件测试（`src/components/__tests__/QuizMode.test.tsx`）
    - 测试完整答题流程：生成题目 → 提交答案 → 反馈 → 下一题
    - 测试连续错2次后显示提示
    - _需求：需求7_

- [ ] 37. E2E 测试（Playwright）
  - [ ]* 37.1 实现 `e2e/clock-interaction.spec.ts`：拖动分针到指定位置，验证数字显示同步更新
    - 测试模式切换 ≤ 300ms 完成
    - _需求：需求1.6、2.4、12.6_
  - [ ]* 37.2 实现 `e2e/quiz-flow.spec.ts`：完整测验流程（生成题目→作答→反馈→下一题）
    - _需求：需求7_
  - [ ]* 37.3 实现 `e2e/pwa.spec.ts`：验证 Service Worker 注册，模拟离线后应用正常运行
    - _需求：需求13.1、13.2_

---

### 第九阶段：性能优化与部署（依赖第八阶段）

- [x] 38. 性能优化
  - [x] 38.1 使用 `@next/bundle-analyzer` 分析 Bundle，确保首屏 JS < 100KB（gzip），总资源 < 200KB
    - 命令：`ANALYZE=true npm run build`
    - _需求：需求16.1、16.2_
  - [x] 38.2 验证教学模式动态导入生效（`next/dynamic`），各模式 chunk 独立
    - _需求：需求16.2_
  - [x] 38.3 验证 Canvas 脏标记优化：仅在角度变化时重绘，CPU 占用 ≤ 10%
    - _需求：需求16.6_
  - [x] 38.4 验证 Zustand 细粒度选择器：所有组件使用具体字段选择器，避免全量订阅
    - _需求：需求16.3_

- [x] 39. Vercel 部署配置
  - [x] 39.1 创建 `vercel.json`：配置 `headers`（缓存控制）、`rewrites`（i18n 路由）
    - _需求：需求14、16_
  - [x] 39.2 在 `next.config.js` 中配置域名占位符（`your-domain.com`），便于后续替换
    - _需求：需求14.1_
  - [x] 39.3 验证 `npm run build` 无错误，静态生成所有 `[locale]` 路由
    - _需求：需求14.5、16.1_

- [x] 40. 最终检查点 — 确保所有测试通过
  - 确保所有测试通过，验证 Core Web Vitals 指标（LCP < 2.5s，FID < 100ms，CLS < 0.1），如有问题请向用户反馈。
  - _需求：需求14.6_

---

## 备注

- 标有 `*` 的子任务为可选项，可在 MVP 阶段跳过以加快交付
- 每个任务均引用了具体需求条款，确保可追溯性
- 属性测试（PBT）每个属性独立为一个子任务，便于单独执行和追踪
- 并行组标注仅表示技术上可并行，实际执行需根据团队人力分配
- 第二阶段（任务3–10）是并行度最高的阶段，建议优先分配多人并行开发
