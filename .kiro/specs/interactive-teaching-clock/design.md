# 设计文档 — Interactive Teaching Clock

## 概述

交互式教学时钟（Interactive Teaching Clock）是一个面向小学教师、学生和家长的纯前端网页工具，通过可视化、可交互的模拟时钟帮助学习者理解时间、角度和分数等数学概念。

本文档记录系统的完整技术设计，涵盖架构、数据模型、渲染引擎、教学模式、样式系统、PWA、SEO、国际化、性能优化和测试策略。

---

## 一、技术选型与架构决策

### 1.1 技术栈

| 层次 | 技术选型 | 版本建议 | 选型理由 |
|------|---------|---------|---------|
| 前端框架 | Next.js (React) | 14.x (App Router) | SSG 静态生成，SEO 友好，Vercel 原生支持，React 生态最大 |
| 语言 | TypeScript | 5.x | 类型安全，IDE 支持好，适合复杂数据模型 |
| 时钟渲染 | SVG + Canvas 混合 | — | SVG 负责静态表盘元素，Canvas 负责动画指针，两层叠加 |
| 状态管理 | Zustand | 4.x | 轻量（~1KB），API 简洁，适合此项目规模 |
| 数据持久化 | localStorage | — | 纯前端，无后端，键名统一使用 `itc_` 前缀 |
| 样式方案 | Tailwind CSS | 3.x | 原子化 CSS，与 Next.js 集成良好，主题切换方便 |
| 动画库 | Framer Motion | 10.x | spring 弹性动画，与 React 集成好 |
| 国际化 | next-intl | 3.x | 与 Next.js App Router 深度集成，支持 SSG |
| PWA | next-pwa (Workbox) | 5.x | 基于 Workbox，配置简单，支持 Service Worker |
| 属性测试 | fast-check | 3.x | TypeScript 原生支持，功能完整 |
| 单元测试 | Vitest + Testing Library | 1.x | 与 Vite 生态兼容，速度快 |
| E2E 测试 | Playwright | 1.x | 跨浏览器，支持移动端模拟 |

### 1.2 关键架构决策

- **渲染分层**：SVG 层（`position: absolute, z-index: 1`）承载表盘、刻度、数字、量角器、扇形等静态/低频更新元素；Canvas 层（`position: absolute, z-index: 2`）承载时针、分针、秒针等高频动画元素。
- **无后端**：所有数据持久化通过 localStorage，键名统一 `itc_` 前缀。
- **SSG 优先**：所有页面使用 `generateStaticParams` + `generateMetadata` 静态生成，确保 SEO 和首屏性能。
- **移动端优先**：布局、触摸交互、按钮尺寸均以移动端为基准设计。


---

## 二、整体架构设计

### 2.1 项目目录结构

```
interactive-teaching-clock/
├── public/
│   ├── icons/                    # PWA 图标（192x192, 512x512 等）
│   ├── manifest.json             # PWA Manifest
│   ├── robots.txt
│   └── sitemap.xml
├── messages/
│   ├── zh.json                   # 中文语言包
│   └── en.json                   # 英文语言包
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── [locale]/
│   │   │   ├── layout.tsx        # 根布局（含 i18n Provider）
│   │   │   ├── page.tsx          # 主页面
│   │   │   └── opengraph-image.tsx
│   │   └── api/                  # （预留，当前无后端）
│   ├── components/
│   │   ├── clock/
│   │   │   ├── ClockContainer.tsx    # 时钟容器（SVG+Canvas 叠加）
│   │   │   ├── ClockSVGLayer.tsx     # SVG 表盘层
│   │   │   ├── ClockCanvasLayer.tsx  # Canvas 指针层
│   │   │   ├── DigitalDisplay.tsx    # 数字时钟显示
│   │   │   └── hooks/
│   │   │       ├── useDrag.ts        # 拖拽逻辑（含惯性）
│   │   │       ├── useSnap.ts        # 吸附逻辑
│   │   │       └── useSpringAnim.ts  # 弹性动画
│   │   ├── modes/
│   │   │   ├── TimeMode.tsx
│   │   │   ├── AngleMode.tsx
│   │   │   ├── FractionMode.tsx
│   │   │   ├── QuizMode.tsx
│   │   │   └── StopwatchMode.tsx
│   │   ├── controls/
│   │   │   ├── ControlPanel.tsx      # 桌面端控制面板
│   │   │   ├── BottomDrawer.tsx      # 移动端底部抽屉
│   │   │   ├── StylePanel.tsx        # 样式配置面板
│   │   │   ├── NumericKeyboard.tsx   # 数字键盘（测验模式）
│   │   │   └── ModeSelector.tsx      # 模式切换器
│   │   └── ui/                       # 通用 UI 组件
│   ├── stores/
│   │   ├── clockStore.ts
│   │   ├── styleStore.ts
│   │   ├── quizStore.ts
│   │   ├── stopwatchStore.ts
│   │   └── uiStore.ts
│   ├── lib/
│   │   ├── clockMath.ts          # 时间↔角度转换、分数化简
│   │   ├── snapLogic.ts          # 吸附算法
│   │   ├── springPhysics.ts      # 弹性动画物理模型
│   │   ├── quizGenerator.ts      # 题目生成
│   │   ├── storage.ts            # localStorage 封装
│   │   └── themes.ts             # 6套主题色值定义
│   ├── types/
│   │   └── index.ts              # 全局 TypeScript 类型定义
│   └── i18n.ts                   # next-intl 配置
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

### 2.2 模块划分

| 模块 | 职责 |
|------|------|
| 时钟引擎 | SVG 表盘渲染、Canvas 指针动画、拖拽交互、吸附、弹性动画 |
| 教学模式 | Time/Angle/Fraction/Quiz/Stopwatch 各模式的 UI 与业务逻辑 |
| 状态管理 | Zustand stores，管理时钟状态、样式、测验、计时器、UI |
| 样式系统 | 6套主题、自定义颜色、localStorage 持久化 |
| 工具函数 | 数学计算、吸附算法、题目生成、存储封装 |
| 国际化 | next-intl，中英文语言包，语言切换 |
| PWA | Service Worker、Manifest、离线缓存 |
| SEO | generateMetadata、Schema.org、sitemap |

### 2.3 数据流图

```mermaid
graph TD
    A[用户交互\n拖拽/点击/触摸] --> B[事件处理层\nuseDrag / onClick]
    B --> C[Zustand Store\n状态更新]
    C --> D1[ClockCanvasLayer\n重绘指针]
    C --> D2[ClockSVGLayer\n更新扇形/弧线]
    C --> D3[DigitalDisplay\n更新数字]
    C --> D4[教学模式组件\n更新辅助信息]
    C --> E[localStorage\n持久化样式/测验数据]
    E --> C
```


---

## 三、数据模型与状态定义

### 3.1 TypeScript 类型定义

```typescript
// src/types/index.ts

// ─── 时间与角度 ───────────────────────────────────────────────
export interface ClockTime {
  hours: number;    // 0–11
  minutes: number;  // 0–59
  seconds: number;  // 0–59
}

export interface HandAngles {
  hourAngle: number;    // 度，0–360，从12点顺时针
  minuteAngle: number;  // 度，0–360
  secondAngle: number;  // 度，0–360
}

// ─── 教学模式 ─────────────────────────────────────────────────
export type TeachingMode = 'time' | 'angle' | 'fraction' | 'quiz' | 'stopwatch' | 'none';
export type ClockMode = 'manual' | 'realtime' | 'autoplay';

// ─── 样式与主题 ───────────────────────────────────────────────
export type ThemeId = 'classic' | 'monochrome' | 'dark' | 'rainbow' | 'chalkboard' | 'highcontrast';

export interface ClockTheme {
  id: ThemeId;
  name: string;
  dialBackground: string;   // 表盘背景色
  outerRing: string;        // 外圈颜色
  innerRing: string;        // 内圈颜色
  hourHand: string;         // 时针颜色
  minuteHand: string;       // 分针颜色
  secondHand: string;       // 秒针颜色
  numbers: string;          // 数字颜色
  tickMarks: string;        // 刻度线颜色
  accent: string;           // 强调色（扇形、弧线等）
  background: string;       // 页面背景色
}

export interface StyleConfig {
  themeId: ThemeId;
  customColors: Partial<Omit<ClockTheme, 'id' | 'name'>>;
  showNumbers: boolean;
  showSecondHand: boolean;
  tickWeight: 'thin' | 'thick';
  numberSize: number;       // px，默认 20
  hourFormat: '12' | '24';
  showDigitalDisplay: boolean;
}

// ─── 测验模式 ─────────────────────────────────────────────────
export type QuizDifficulty = 'hour' | 'five-minutes' | 'any';
export type QuizQuestionType = 'read-to-set' | 'see-to-read';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  targetTime: ClockTime;
  difficulty: QuizDifficulty;
}

export interface QuizAttempt {
  questionId: string;
  targetTime: ClockTime;
  answeredTime: ClockTime;
  isCorrect: boolean;
  attemptCount: number;     // 本题尝试次数
  timestamp: number;
}

export interface QuizSession {
  sessionId: string;
  startedAt: number;
  questions: QuizAttempt[];
  totalCorrect: number;
  totalAttempts: number;
}

// ─── 计时器模式 ───────────────────────────────────────────────
export type StopwatchState = 'idle' | 'running' | 'paused' | 'finished';
export type StopwatchMode = 'stopwatch' | 'countdown';

export interface StopwatchData {
  mode: StopwatchMode;
  state: StopwatchState;
  elapsedSeconds: number;
  targetSeconds: number;    // 倒计时目标（秒表模式为 0）
  lastTickAt: number | null; // 上次 tick 的时间戳
}

// ─── localStorage 持久化数据 ──────────────────────────────────
export interface PersistedQuizHistory {
  sessions: QuizSession[];
  lastUpdated: number;
}
```

### 3.2 Zustand Store 结构

```typescript
// ─── ClockStore ───────────────────────────────────────────────
interface ClockStore {
  time: ClockTime;
  angles: HandAngles;
  mode: ClockMode;
  teachingMode: TeachingMode;
  snapEnabled: boolean;
  // Actions
  setTime: (time: ClockTime) => void;
  setAngle: (hand: 'hour' | 'minute' | 'second', angle: number) => void;
  setMode: (mode: ClockMode) => void;
  setTeachingMode: (mode: TeachingMode) => void;
  toggleSnap: () => void;
  randomize: () => void;
  reset: () => void;
}

// ─── StyleStore ───────────────────────────────────────────────
interface StyleStore {
  config: StyleConfig;
  activeTheme: ClockTheme;
  // Actions
  applyTheme: (themeId: ThemeId) => void;
  updateCustomColor: (key: keyof ClockTheme, value: string) => void;
  updateConfig: (patch: Partial<StyleConfig>) => void;
  persist: () => void;   // 写入 localStorage
  hydrate: () => void;   // 从 localStorage 读取
}

// ─── QuizStore ────────────────────────────────────────────────
interface QuizStore {
  currentQuestion: QuizQuestion | null;
  currentSession: QuizSession | null;
  wrongCount: number;    // 当前题目连续错误次数
  showHint: boolean;     // 连续错 2 次后显示提示
  // Actions
  startSession: (difficulty: QuizDifficulty) => void;
  generateQuestion: () => void;
  submitAnswer: (answered: ClockTime) => boolean;
  nextQuestion: () => void;
  endSession: () => void;
  persistHistory: () => void;
}

// ─── StopwatchStore ───────────────────────────────────────────
interface StopwatchStore {
  data: StopwatchData;
  // Actions
  start: () => void;
  pause: () => void;
  reset: () => void;
  setTarget: (seconds: number) => void;
  switchMode: (mode: StopwatchMode) => void;
  tick: () => void;      // 每秒调用一次
}

// ─── UIStore ──────────────────────────────────────────────────
interface UIStore {
  isFullscreen: boolean;
  isDrawerOpen: boolean;   // 移动端底部抽屉
  activePanel: 'controls' | 'style' | null;
  locale: 'zh' | 'en';
  // Actions
  toggleFullscreen: () => void;
  toggleDrawer: () => void;
  setActivePanel: (panel: UIStore['activePanel']) => void;
  setLocale: (locale: 'zh' | 'en') => void;
}
```

### 3.3 localStorage 键名规范

| 键名 | 类型 | 说明 |
|------|------|------|
| `itc_theme` | `ThemeId` | 当前主题 ID |
| `itc_style` | `StyleConfig` | 完整样式配置（JSON 序列化） |
| `itc_lang` | `'zh' \| 'en'` | 语言设置 |
| `itc_quiz_history` | `PersistedQuizHistory` | 测验历史数据（JSON 序列化） |
| `itc_stopwatch` | `StopwatchData` | 计时器状态（JSON 序列化） |


---

## 四、时钟渲染引擎设计

### 4.1 坐标系定义

```
SVG 视口：400×400（viewBox="0 0 400 400"）
中心点：cx=200, cy=200
外圈半径：R_outer = 190
表盘半径：R_dial = 180
数字半径：R_number = 155
分钟刻度半径（外）：R_tick_min_outer = 180
分钟刻度半径（内）：R_tick_min_inner = 172
小时刻度半径（外）：R_tick_hr_outer = 180
小时刻度半径（内）：R_tick_hr_inner = 162
时针长度：L_hour = 100
分针长度：L_minute = 135
秒针长度：L_second = 150
时针宽度：W_hour = 8px
分针宽度：W_minute = 5px
秒针宽度：W_second = 2px
```

### 4.2 SVG 层元素规格

SVG 层渲染以下静态/低频元素：

1. **外圈**：`<circle cx=200 cy=200 r=190>`，stroke 为 `outerRing` 色
2. **表盘背景**：`<circle cx=200 cy=200 r=180>`，fill 为 `dialBackground` 色
3. **60个分钟刻度线**：角度 `θ_i = i × 6°`，从 `(200 + R_tick_min_inner × sin θ, 200 - R_tick_min_inner × cos θ)` 到外端
4. **12个小时刻度线**：角度 `θ_i = i × 30°`，更粗更长
5. **1–12 数字**：位于 `R_number` 半径处，`<text>` 元素，`text-anchor="middle"`
6. **教学模式叠加层**（条件渲染）：
   - Time Mode：扇形 `<path>` + 进度条 `<rect>`
   - Angle Mode：量角器 `<g>` + 两条弧线 `<path>`
   - Fraction Mode：扇形 `<path>`
   - Stopwatch Mode：扇形 `<path>`

### 4.3 Canvas 层指针绘制算法

```typescript
// 角度约定：0° = 12点方向，顺时针增加，单位：度
function drawHand(
  ctx: CanvasRenderingContext2D,
  angleDeg: number,
  length: number,
  width: number,
  color: string,
  cx: number,
  cy: number
) {
  const rad = (angleDeg - 90) * (Math.PI / 180); // 转为标准数学角度
  const x = cx + length * Math.cos(rad);
  const y = cy + length * Math.sin(rad);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// 每帧渲染（requestAnimationFrame）
function renderFrame(ctx, angles, theme) {
  ctx.clearRect(0, 0, 400, 400);
  drawHand(ctx, angles.hourAngle, 100, 8, theme.hourHand, 200, 200);
  drawHand(ctx, angles.minuteAngle, 135, 5, theme.minuteHand, 200, 200);
  drawHand(ctx, angles.secondAngle, 150, 2, theme.secondHand, 200, 200);
  // 中心圆点
  ctx.beginPath();
  ctx.arc(200, 200, 6, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();
}
```

### 4.4 时间 ↔ 角度转换公式

```typescript
// 时间 → 角度
function timeToAngles(h: number, m: number, s: number): HandAngles {
  const minuteAngle = (m / 60) * 360 + (s / 60) * 6;
  const hourAngle = ((h % 12) / 12) * 360 + (m / 60) * 30 + (s / 3600) * 0.5;
  const secondAngle = (s / 60) * 360;
  return { hourAngle, minuteAngle, secondAngle };
}

// 角度 → 时间（分针角度 → 分钟数）
function minuteAngleToMinutes(angle: number): number {
  return Math.round((angle / 360) * 60) % 60;
}

// 角度 → 时间（时针角度 → 小时数，需结合分针）
function hourAngleToHours(angle: number): number {
  return Math.floor((angle / 360) * 12) % 12;
}
```

### 4.5 触屏/鼠标拖拽算法

```typescript
// 计算拖拽角度（相对于时钟中心）
function getAngleFromEvent(
  event: MouseEvent | Touch,
  centerX: number,
  centerY: number
): number {
  const dx = event.clientX - centerX;
  const dy = event.clientY - centerY;
  // atan2 返回 -π 到 π，转换为 0–360（从12点顺时针）
  let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (angle < 0) angle += 360;
  return angle % 360;
}
```

### 4.6 惯性滑动物理模型

```typescript
// 惯性参数
const INERTIA_FRICTION = 0.92;  // 摩擦系数（每帧速度衰减）
const INERTIA_MIN_VELOCITY = 0.1; // 停止阈值（度/帧）

interface InertiaState {
  velocity: number;   // 当前角速度（度/帧）
  angle: number;      // 当前角度
}

// 手指离开后启动惯性动画
function startInertia(state: InertiaState, onUpdate: (angle: number) => void) {
  let { velocity, angle } = state;
  function step() {
    velocity *= INERTIA_FRICTION;
    angle = (angle + velocity + 360) % 360;
    onUpdate(angle);
    if (Math.abs(velocity) > INERTIA_MIN_VELOCITY) {
      requestAnimationFrame(step);
    }
  }
  requestAnimationFrame(step);
}
```

### 4.7 吸附（Snap）算法

```typescript
// 将角度吸附到最近的分钟刻度（每6°一格）
function snapToMinute(angle: number): number {
  const step = 6; // 360 / 60
  return Math.round(angle / step) * step % 360;
}

// 幂等性保证：snap(snap(θ)) === snap(θ)
// 因为 round(round(x/6)*6 / 6)*6 === round(x/6)*6
```

### 4.8 弹性动画（Spring Animation）

使用 Framer Motion 的 `animate` + `spring` 配置：

```typescript
import { animate } from 'framer-motion';

function springToAngle(
  from: number,
  to: number,
  onUpdate: (v: number) => void
) {
  animate(from, to, {
    type: 'spring',
    stiffness: 200,
    damping: 20,
    mass: 1,
    onUpdate,
  });
}
// 预期动画时长：300–500ms，有弹性回弹效果
```


---

## 五、教学模式设计

### 5.1 Time Mode（时间模式）

**UI 布局：**
- 时钟上方：文字说明（"3小时 15分钟" / "3 hours 15 minutes"）
- 时钟内部 SVG 叠加：从12点到分针位置的扇形填充（`accent` 色，透明度 0.3）
- 时钟下方：水平进度条，宽度 = 分钟数/60 × 100%

**扇形绘制算法（SVG path）：**
```typescript
function sectorPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}
// Time Mode：startDeg=0（12点），endDeg=minuteAngle
```

**经过时间计算逻辑：**
```typescript
function calcElapsed(t1: ClockTime, t2: ClockTime): { hours: number; minutes: number } {
  const total1 = t1.hours * 60 + t1.minutes;
  const total2 = t2.hours * 60 + t2.minutes;
  let diff = total2 - total1;
  if (diff < 0) diff += 24 * 60; // 跨日处理
  return { hours: Math.floor(diff / 60), minutes: diff % 60 };
}
```

---

### 5.2 Angle Mode（角度模式）

**量角器 SVG 规格：**
- 半圆量角器，半径 = 160（略小于表盘）
- 中心对齐时钟中心
- 刻度：0°–180°，每10°一个主刻度，每5°一个次刻度
- 颜色：半透明白色（`rgba(255,255,255,0.6)`），不遮挡指针

**两条弧线绘制算法：**
```typescript
// 弧线1：从12点（0°）到分针（minuteAngle），顺时针，颜色 accent1
// 弧线2：时针到分针的夹角，颜色 accent2
function arcPath(cx, cy, r, startDeg, endDeg): string {
  const s = polarToCartesian(cx, cy, r, startDeg);
  const e = polarToCartesian(cx, cy, r, endDeg);
  const large = (endDeg - startDeg + 360) % 360 > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

// 夹角计算（始终取 0–180°）
function handAngle(hourAngle: number, minuteAngle: number): number {
  const diff = Math.abs(hourAngle - minuteAngle);
  return Math.min(diff, 360 - diff);
}
```

**角度数值显示：** 精确到 0.1°，显示在时钟右侧信息面板。

---

### 5.3 Fraction Mode（分数模式）

**扇形动画过渡：** 使用 SVG `<path>` + Framer Motion `animate`，`d` 属性从当前扇形路径过渡到新路径，时长 100ms。

**分数计算逻辑：**
```typescript
function calcFractions(minutes: number) {
  const numerator = minutes;
  const denominator = 60;
  const g = gcd(numerator, denominator);
  const simplified = { p: numerator / g, q: denominator / g };
  // 带分数（minutes >= 60 时，此处 minutes 始终 < 60，带分数整数部分为 0）
  const mixed = minutes === 0
    ? { whole: 0, p: 0, q: 1 }
    : { whole: 0, p: simplified.p, q: simplified.q };
  const percent = ((minutes / 60) * 100).toFixed(1);
  return { raw: `${numerator}/60`, simplified: `${simplified.p}/${simplified.q}`, mixed, percent };
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
```

**显示布局：** 时钟右侧垂直排列四行：未化简 → 最简 → 带分数 → 百分比。

---

### 5.4 Quiz Mode（测验模式）

**题目生成算法：**
```typescript
function generateQuestion(difficulty: QuizDifficulty, type: QuizQuestionType): QuizQuestion {
  let minutes: number;
  switch (difficulty) {
    case 'hour':        minutes = 0; break;
    case 'five-minutes': minutes = Math.floor(Math.random() * 12) * 5; break;
    case 'any':         minutes = Math.floor(Math.random() * 60); break;
  }
  const hours = Math.floor(Math.random() * 12);
  return {
    id: crypto.randomUUID(),
    type,
    targetTime: { hours, minutes, seconds: 0 },
    difficulty,
  };
}
```

**数字键盘组件：** 0–9 数字键 + 冒号分隔 + 退格键 + 确认键，布局 3×4 网格，每键最小 44×44px。

**答案验证逻辑（±1分钟容差）：**
```typescript
function validateAnswer(target: ClockTime, answered: ClockTime): boolean {
  const t = target.hours * 60 + target.minutes;
  const a = answered.hours * 60 + answered.minutes;
  const diff = Math.abs(t - a);
  return diff <= 1 || diff >= 719; // 处理跨12小时边界
}
```

**反馈动效：**
- 正确：绿色光晕 + 对勾图标，持续 1.5s
- 错误：红色抖动动画（shake），持续 0.5s
- 连续错 2 次：高亮目标位置（半透明绿色指针叠加）

**成绩统计 localStorage 数据结构：** 见 `PersistedQuizHistory`（§3.1）。

---

### 5.5 Stopwatch Mode（计时器模式）

**状态机：**

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> running : start()
    running --> paused : pause()
    paused --> running : start()
    running --> finished : countdown reaches 0
    finished --> idle : reset()
    paused --> idle : reset()
    running --> idle : reset()
```

**倒计时设置交互：**
- 数字输入框：输入分钟数（0–99），实时更新 `targetSeconds`
- 拖动分针：将分针拖到目标位置，`targetSeconds = minuteAngle / 360 * 3600`（以分钟为单位）

**表盘扇形可视化：**
- 秒表模式：扇形从0°到 `(elapsedSeconds / 3600) * 360°`
- 倒计时模式：扇形从0°到 `(remainingSeconds / targetSeconds) * 360°`，颜色随剩余时间变化（绿→黄→红）

**tick 逻辑（每秒调用）：**
```typescript
function tick(state: StopwatchData): StopwatchData {
  if (state.state !== 'running') return state;
  if (state.mode === 'stopwatch') {
    return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };
  } else {
    const remaining = state.targetSeconds - state.elapsedSeconds - 1;
    if (remaining <= 0) {
      return { ...state, elapsedSeconds: state.targetSeconds, state: 'finished' };
    }
    return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };
  }
}
```


---

## 六、控制面板与样式系统设计

### 6.1 桌面端控制面板布局

- 位置：时钟右侧，固定宽度 280px，垂直滚动
- 分区：模式选择 → 时钟控制 → 样式配置
- 模式选择：5个图标按钮（Time/Angle/Fraction/Quiz/Stopwatch）
- 时钟控制：实时时间开关、重置、自动播放、吸附开关、随机生成
- 样式配置：主题选择（6个色块）+ 自定义颜色（颜色选择器）

### 6.2 移动端底部抽屉

**触发方式（两种）：**
1. 点击屏幕底部常驻的"控制"按钮（高度 44px，全宽）
2. 从屏幕底部边缘上滑手势（检测 `touchstart` + `touchmove`，上滑距离 > 50px 触发）

**实现方案：**
```typescript
// 上滑手势检测
let touchStartY = 0;
element.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0].clientY;
});
element.addEventListener('touchmove', (e) => {
  const dy = touchStartY - e.touches[0].clientY;
  if (dy > 50) openDrawer();
});
```

**抽屉动画：** Framer Motion `AnimatePresence` + `y: '100%' → y: 0`，spring 动画。

### 6.3 六套预设主题色值

```typescript
// src/lib/themes.ts
export const THEMES: Record<ThemeId, ClockTheme> = {
  classic: {
    id: 'classic', name: '经典课堂',
    dialBackground: '#FFF8F0', outerRing: '#8B4513', innerRing: '#D2691E',
    hourHand: '#2C1810', minuteHand: '#4A3728', secondHand: '#CC3300',
    numbers: '#2C1810', tickMarks: '#8B4513', accent: '#FF6B35',
    background: '#F5E6D3',
  },
  monochrome: {
    id: 'monochrome', name: '简约黑白',
    dialBackground: '#FFFFFF', outerRing: '#000000', innerRing: '#333333',
    hourHand: '#000000', minuteHand: '#333333', secondHand: '#666666',
    numbers: '#000000', tickMarks: '#000000', accent: '#000000',
    background: '#F0F0F0',
  },
  dark: {
    id: 'dark', name: '夜间模式',
    dialBackground: '#1A1A2E', outerRing: '#4A4A8A', innerRing: '#2D2D5E',
    hourHand: '#E0E0FF', minuteHand: '#B0B0DD', secondHand: '#FF6B9D',
    numbers: '#C0C0FF', tickMarks: '#6060AA', accent: '#FF6B9D',
    background: '#0D0D1A',
  },
  rainbow: {
    id: 'rainbow', name: '彩虹儿童',
    dialBackground: '#FFFDE7', outerRing: '#FF4081', innerRing: '#FF80AB',
    hourHand: '#E91E63', minuteHand: '#2196F3', secondHand: '#4CAF50',
    numbers: '#9C27B0', tickMarks: '#FF9800', accent: '#FF4081',
    background: '#FFF9C4',
  },
  chalkboard: {
    id: 'chalkboard', name: '粉笔黑板',
    dialBackground: '#2D5016', outerRing: '#4A7A28', innerRing: '#3D6B1E',
    hourHand: '#F5F5DC', minuteHand: '#FFFFF0', secondHand: '#FFD700',
    numbers: '#F5F5DC', tickMarks: '#8FBC8F', accent: '#FFD700',
    background: '#1A3A0A',
  },
  highcontrast: {
    id: 'highcontrast', name: '高对比度',
    dialBackground: '#FFFFFF', outerRing: '#000000', innerRing: '#000000',
    hourHand: '#000000', minuteHand: '#0000FF', secondHand: '#FF0000',
    numbers: '#000000', tickMarks: '#000000', accent: '#FF0000',
    background: '#FFFFFF',
  },
};
```

### 6.4 localStorage 样式配置序列化

```typescript
// 写入
function persistStyle(config: StyleConfig): void {
  try {
    localStorage.setItem('itc_theme', config.themeId);
    localStorage.setItem('itc_style', JSON.stringify(config));
  } catch { /* 静默失败，回退默认主题 */ }
}

// 读取
function hydrateStyle(): StyleConfig | null {
  try {
    const raw = localStorage.getItem('itc_style');
    return raw ? JSON.parse(raw) as StyleConfig : null;
  } catch { return null; }
}
```


---

## 七、PWA 与 Service Worker 设计

### 7.1 next-pwa 配置

```javascript
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'itc-static-v1',
        expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
  ],
  disable: process.env.NODE_ENV === 'development',
});
```

### 7.2 缓存策略

| 资源类型 | 策略 | 说明 |
|---------|------|------|
| HTML 页面 | Network First | 优先网络，离线回退缓存 |
| JS/CSS 静态资源 | Cache First | 优先缓存，版本号控制更新 |
| 字体文件 | Cache First | 长期缓存 |
| 图标/图片 | Cache First | 长期缓存 |

### 7.3 Manifest.json 完整配置

```json
{
  "name": "Interactive Teaching Clock",
  "short_name": "教学时钟",
  "description": "交互式教学时钟 — 帮助学生学习时间、角度和分数",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F5E6D3",
  "theme_color": "#8B4513",
  "orientation": "any",
  "icons": [
    { "src": "/icons/icon-72x72.png", "sizes": "72x72", "type": "image/png" },
    { "src": "/icons/icon-96x96.png", "sizes": "96x96", "type": "image/png" },
    { "src": "/icons/icon-128x128.png", "sizes": "128x128", "type": "image/png" },
    { "src": "/icons/icon-144x144.png", "sizes": "144x144", "type": "image/png" },
    { "src": "/icons/icon-152x152.png", "sizes": "152x152", "type": "image/png" },
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-384x384.png", "sizes": "384x384", "type": "image/png" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "categories": ["education", "utilities"],
  "lang": "zh-CN"
}
```

### 7.4 图标规格清单

需提供以下尺寸的 PNG 图标：72×72、96×96、128×128、144×144、152×152、192×192、384×384、512×512。其中 192×192 和 512×512 需提供 `maskable` 版本（安全区域内绘制图标）。

---

## 八、SEO 与静态生成方案

### 8.1 generateMetadata 配置

```typescript
// src/app/[locale]/layout.tsx
export async function generateMetadata({ params }: { params: { locale: string } }) {
  return {
    title: '交互式教学时钟 | Interactive Teaching Clock',
    description: '免费在线教学时钟工具，支持时间、角度、分数教学模式，适合小学课堂和家庭辅导。',
    keywords: ['教学时钟', '时钟教学', '角度', '分数', 'teaching clock', 'interactive clock'],
    alternates: {
      canonical: 'https://your-domain.com',
      languages: { 'zh-CN': '/zh', 'en': '/en' },
    },
    openGraph: {
      title: '交互式教学时钟',
      description: '可视化时钟教学工具，支持时间/角度/分数/测验/计时器五种教学模式',
      url: 'https://your-domain.com',
      siteName: 'Interactive Teaching Clock',
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
      locale: 'zh_CN',
      type: 'website',
    },
    robots: { index: true, follow: true },
  };
}
```

### 8.2 Schema.org 结构化数据

```typescript
// 在 layout.tsx 中注入
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  'applicationCategory': 'EducationalApplication',
  'name': 'Interactive Teaching Clock',
  'description': '交互式教学时钟，帮助学生学习时间、角度和分数概念',
  'url': 'https://your-domain.com',
  'operatingSystem': 'Web Browser',
  'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
  'educationalLevel': 'Primary Education',
  'teaches': ['时间读取', '角度概念', '分数概念'],
};
```

### 8.3 sitemap.xml 生成

```typescript
// src/app/sitemap.ts
export default function sitemap() {
  return [
    { url: 'https://your-domain.com', lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: 'https://your-domain.com/en', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
  ];
}
```

### 8.4 robots.txt

```
User-agent: *
Allow: /
Sitemap: https://your-domain.com/sitemap.xml
```


---

## 九、国际化架构设计

### 9.1 方案选型：next-intl

选择 `next-intl` 3.x，原因：
- 与 Next.js App Router 深度集成，支持 SSG
- 支持服务端和客户端组件
- 类型安全的翻译键
- 内置时间/数字格式化

### 9.2 i18n 文件结构

```json
// messages/zh.json（示例结构）
{
  "common": {
    "appName": "交互式教学时钟",
    "reset": "重置",
    "start": "开始",
    "pause": "暂停",
    "next": "下一题",
    "fullscreen": "全屏"
  },
  "modes": {
    "time": "时间模式",
    "angle": "角度模式",
    "fraction": "分数模式",
    "quiz": "测验模式",
    "stopwatch": "计时器"
  },
  "time": {
    "hours": "{count}小时",
    "minutes": "{count}分钟",
    "am": "上午",
    "pm": "下午"
  },
  "quiz": {
    "prompt_read_to_set": "请将时钟拨到 {time}",
    "prompt_see_to_read": "请读出时钟显示的时间",
    "correct": "正确！",
    "tryAgain": "再试一次",
    "hint": "提示：正确答案是 {time}",
    "difficulty": { "hour": "整点", "fiveMinutes": "5分钟", "any": "任意" }
  },
  "style": {
    "themes": {
      "classic": "经典课堂",
      "monochrome": "简约黑白",
      "dark": "夜间模式",
      "rainbow": "彩虹儿童",
      "chalkboard": "粉笔黑板",
      "highcontrast": "高对比度"
    }
  }
}
```

```json
// messages/en.json（对应英文版本，键集合与 zh.json 完全相同）
{
  "common": {
    "appName": "Interactive Teaching Clock",
    "reset": "Reset",
    "start": "Start",
    "pause": "Pause",
    "next": "Next",
    "fullscreen": "Fullscreen"
  },
  "modes": {
    "time": "Time Mode",
    "angle": "Angle Mode",
    "fraction": "Fraction Mode",
    "quiz": "Quiz Mode",
    "stopwatch": "Stopwatch"
  },
  "time": {
    "hours": "{count} hour(s)",
    "minutes": "{count} minute(s)",
    "am": "AM",
    "pm": "PM"
  },
  "quiz": {
    "prompt_read_to_set": "Set the clock to {time}",
    "prompt_see_to_read": "What time does the clock show?",
    "correct": "Correct!",
    "tryAgain": "Try again",
    "hint": "Hint: The answer is {time}",
    "difficulty": { "hour": "On the hour", "fiveMinutes": "5 minutes", "any": "Any time" }
  },
  "style": {
    "themes": {
      "classic": "Classic Classroom",
      "monochrome": "Black & White",
      "dark": "Dark Mode",
      "rainbow": "Rainbow Kids",
      "chalkboard": "Chalkboard",
      "highcontrast": "High Contrast"
    }
  }
}
```

### 9.3 语言切换组件

```typescript
// 语言切换按钮，始终可见（右上角）
// 切换时：更新 UIStore.locale + localStorage itc_lang + next-intl router.replace
function LanguageSwitcher() {
  const locale = useUIStore(s => s.locale);
  const router = useRouter();
  const toggle = () => {
    const next = locale === 'zh' ? 'en' : 'zh';
    router.replace(`/${next}`); // 切换路由，不刷新页面
    localStorage.setItem('itc_lang', next);
  };
  return <button onClick={toggle}>{locale === 'zh' ? 'EN' : '中文'}</button>;
}
```

### 9.4 时间格式本地化

```typescript
// 中文：上午/下午 + 时:分
// 英文：AM/PM + h:mm
function formatTime(time: ClockTime, locale: string, format: '12' | '24'): string {
  if (format === '24') return `${String(time.hours).padStart(2,'0')}:${String(time.minutes).padStart(2,'0')}`;
  const period = time.hours < 12
    ? (locale === 'zh' ? '上午' : 'AM')
    : (locale === 'zh' ? '下午' : 'PM');
  const h = time.hours % 12 || 12;
  return `${period} ${h}:${String(time.minutes).padStart(2,'0')}`;
}
```

---

## 十、性能优化策略

### 10.1 代码分割

```typescript
// 教学模式按需加载（动态导入）
const TimeMode = dynamic(() => import('@/components/modes/TimeMode'), { ssr: false });
const AngleMode = dynamic(() => import('@/components/modes/AngleMode'), { ssr: false });
const FractionMode = dynamic(() => import('@/components/modes/FractionMode'), { ssr: false });
const QuizMode = dynamic(() => import('@/components/modes/QuizMode'), { ssr: false });
const StopwatchMode = dynamic(() => import('@/components/modes/StopwatchMode'), { ssr: false });
```

### 10.2 Canvas 动画优化

- 使用 `requestAnimationFrame` 驱动 Canvas 重绘，避免 `setInterval`
- 仅在角度变化时重绘（脏标记机制）
- Canvas 尺寸使用 `devicePixelRatio` 适配高清屏

```typescript
function setupCanvas(canvas: HTMLCanvasElement) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = 400 * dpr;
  canvas.height = 400 * dpr;
  canvas.style.width = '400px';
  canvas.style.height = '400px';
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  return ctx;
}
```

### 10.3 Zustand 选择器优化

```typescript
// 避免不必要重渲染：使用细粒度选择器
const minuteAngle = useClockStore(s => s.angles.minuteAngle); // ✅
const store = useClockStore(); // ❌ 任何状态变化都会触发重渲染
```

### 10.4 Bundle 目标

| 资源 | 目标大小（gzip） |
|------|----------------|
| 首屏 JS | < 100KB |
| 首屏 CSS | < 20KB |
| 总资源 | < 200KB |

通过 `@next/bundle-analyzer` 分析，确保 Framer Motion 按需导入（`import { animate } from 'framer-motion'`）。


---

## 十一、正确性属性（Correctness Properties）

*属性（Property）是在系统所有合法执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

---

### 属性 1：时间与角度的双向转换（往返属性）

*对于任意* 合法时间值 `(h, m)`（0 ≤ h < 12，0 ≤ m < 60），将时间转换为指针角度，再将角度转换回时间，结果应与原始时间等价（误差 ≤ 0.5 分钟）。

**形式化：** `angle_to_time(time_to_angle(h, m)) ≈ (h, m)`

**Validates: Requirements 属性1**

---

### 属性 2：分数化简的综合正确性（不变量 + 幂等性）

*对于任意* 分针位置 `m`（0 ≤ m < 60）：
- 化简后的分数 `p/q` 满足 `p/q = m/60` 且 `gcd(p, q) = 1`
- 化简操作是幂等的：`simplify(simplify(m/60)) == simplify(m/60)`

**Validates: Requirements 属性2**

---

### 属性 3：角度计算的范围约束（不变量）

*对于任意* 时针和分针位置：
- 从12点方向到分针的顺时针角度始终在 `[0°, 360°)` 范围内
- 时针与分针之间的夹角始终在 `[0°, 180°]` 范围内

**Validates: Requirements 属性3**

---

### 属性 4：经过时间计算的正确性（模型测试）

*对于任意* 起始时间 `t1` 和结束时间 `t2`：
- 经过时间 = `t2 - t1`（分钟数），结果应与直接计算一致
- 若 `t2 < t1`，经过时间应为 `t2 + 24×60 - t1`（跨日情况）
- 经过时间始终为非负数

**Validates: Requirements 属性4**

---

### 属性 5：随机时间生成的无重复性与均匀性（统计属性）

*对于任意* 连续两次随机生成的时间，两次结果不相同。对于大量样本（N ≥ 1000），生成的时间在 `[0, 720)` 分钟范围内的分布应通过卡方检验（p > 0.05）。

**Validates: Requirements 属性5**

---

### 属性 6：样式配置的序列化往返（往返属性）

*对于任意* 合法的样式配置对象 `config`，序列化到 JSON 再反序列化，结果应与原始配置对象深度相等。

**形式化：** `deserialize(serialize(config)) == config`

**Validates: Requirements 属性6**

---

### 属性 7：吸附行为的幂等性（幂等属性）

*对于任意* 指针角度 `θ`，在 Snap 模式下，对角度执行一次吸附操作与执行两次吸附操作，结果相同。

**形式化：** `snap(snap(θ)) == snap(θ)`

**Validates: Requirements 属性7**

---

### 属性 8：计时器状态机不变量（不变量）

*对于任意* 计时器 tick 序列：
- 倒计时归零后，计时值不会变为负数（`elapsedSeconds ≤ targetSeconds`）
- 暂停后恢复计时，累计时间 = 暂停前时间 + 恢复后新增 tick 数

**Validates: Requirements 属性8**

---

### 属性 9：i18n 文本完整性（不变量）

*对于任意* 已注册的语言包，其翻译键集合与默认语言包（英文）的键集合完全相同，不存在缺失键。

**形式化：** `keys(lang_pack) == keys(default_pack)` 对所有已注册语言成立

**Validates: Requirements 属性9**


---

## 十二、错误处理

| 场景 | 处理策略 |
|------|---------|
| localStorage 读取失败 | 静默捕获，回退到默认主题和配置，不显示错误 |
| localStorage 写入失败（存储满） | 静默捕获，继续运行，不持久化 |
| 系统时间获取失败 | 显示错误提示，回退到手动模式 |
| 浏览器不支持全屏 API | 显示提示信息，建议使用浏览器缩放 |
| Canvas 上下文获取失败 | 回退到纯 SVG 渲染模式 |
| i18n 翻译键缺失 | 显示键名作为 fallback，不崩溃 |
| Service Worker 注册失败 | 静默失败，应用正常运行（无离线支持） |

---

## 十三、测试策略

### 13.1 测试工具选型

| 类型 | 工具 | 说明 |
|------|------|------|
| 单元测试 | Vitest + @testing-library/react | 快速，与 Vite 生态兼容 |
| 属性测试（PBT） | fast-check | TypeScript 原生支持，功能完整 |
| E2E 测试 | Playwright | 跨浏览器，支持移动端模拟 |

### 13.2 测试文件组织

```
src/
├── lib/
│   ├── __tests__/
│   │   ├── clockMath.test.ts       # 单元测试：时间↔角度转换
│   │   ├── clockMath.pbt.ts        # 属性测试：属性1、3、4
│   │   ├── snapLogic.pbt.ts        # 属性测试：属性7
│   │   ├── fractionMath.pbt.ts     # 属性测试：属性2
│   │   ├── quizGenerator.pbt.ts    # 属性测试：属性5
│   │   ├── storage.pbt.ts          # 属性测试：属性6
│   │   └── stopwatch.pbt.ts        # 属性测试：属性8
├── components/
│   └── __tests__/
│       ├── ClockContainer.test.tsx
│       └── QuizMode.test.tsx
e2e/
├── clock-interaction.spec.ts       # 拖拽指针、模式切换
├── quiz-flow.spec.ts               # 完整测验流程
└── pwa.spec.ts                     # 离线功能
```

### 13.3 属性测试配置（fast-check）

每个属性测试运行最少 100 次迭代，使用注释标注对应设计属性：

```typescript
// Feature: interactive-teaching-clock, Property 1: 时间与角度的双向转换
import * as fc from 'fast-check';
import { describe, it, expect } from 'vitest';
import { timeToAngles, angleToTime } from '../clockMath';

describe('属性1：时间与角度往返转换', () => {
  it('angle_to_time(time_to_angle(h, m)) ≈ (h, m)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 11 }),
        fc.integer({ min: 0, max: 59 }),
        (h, m) => {
          const angles = timeToAngles(h, m, 0);
          const recovered = angleToTime(angles.hourAngle, angles.minuteAngle);
          expect(Math.abs(recovered.minutes - m)).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: interactive-teaching-clock, Property 7: 吸附幂等性
describe('属性7：吸附幂等性', () => {
  it('snap(snap(θ)) === snap(θ)', () => {
    fc.assert(
      fc.property(fc.float({ min: 0, max: 359.99 }), (angle) => {
        const once = snapToMinute(angle);
        const twice = snapToMinute(once);
        expect(twice).toBe(once);
      }),
      { numRuns: 100 }
    );
  });
});
```

### 13.4 单元测试重点

- 具体时间值的角度转换（如 3:00 → 时针90°，分针0°）
- 分数化简边界值（0分、30分、60分）
- 测验答案验证的边界（±1分钟容差、跨12小时边界）
- 计时器状态机转换（idle→running→paused→idle）
- localStorage 读写失败的 fallback 行为

### 13.5 E2E 测试核心流程

1. 拖动分针到指定位置，验证数字显示同步更新
2. 切换教学模式，验证 UI 在 300ms 内完成切换
3. 完成一次完整测验流程（生成题目→作答→反馈→下一题）
4. 应用主题，验证时钟颜色更新
5. 移动端：上滑手势打开底部抽屉


---

## 附录：架构图

### 系统架构图

```mermaid
graph TB
    subgraph Browser
        subgraph NextJS["Next.js App (SSG)"]
            Page["[locale]/page.tsx"]
            Layout["[locale]/layout.tsx\n(i18n Provider)"]
        end
        subgraph Components
            CC["ClockContainer\n(SVG + Canvas 叠加)"]
            SVG["ClockSVGLayer\n(表盘/刻度/扇形/量角器)"]
            Canvas["ClockCanvasLayer\n(时针/分针/秒针)"]
            DD["DigitalDisplay"]
            Modes["教学模式组件\n(Time/Angle/Fraction/Quiz/Stopwatch)"]
            Panel["控制面板\n(桌面端 / 移动端抽屉)"]
        end
        subgraph Stores["Zustand Stores"]
            CS["ClockStore"]
            SS["StyleStore"]
            QS["QuizStore"]
            SWS["StopwatchStore"]
            US["UIStore"]
        end
        subgraph Lib
            Math["clockMath.ts"]
            Snap["snapLogic.ts"]
            Spring["springPhysics.ts"]
            Quiz["quizGenerator.ts"]
            Storage["storage.ts"]
            Themes["themes.ts"]
        end
        LS["localStorage\n(itc_theme / itc_style\nitc_lang / itc_quiz_history\nitc_stopwatch)"]
    end
    SW["Service Worker\n(PWA 离线缓存)"]

    Page --> CC
    Page --> Panel
    CC --> SVG
    CC --> Canvas
    CC --> DD
    CC --> Modes
    Components --> Stores
    Stores --> Lib
    SS --> LS
    QS --> LS
    SWS --> LS
    US --> LS
    Browser --> SW
```

### 组件树图

```mermaid
graph TD
    App["App (layout.tsx)"]
    App --> LP["LocaleProvider (next-intl)"]
    LP --> ZP["ZustandProvider"]
    ZP --> Main["MainPage"]
    Main --> CC["ClockContainer"]
    Main --> CP["ControlPanel / BottomDrawer"]
    CC --> SVG["ClockSVGLayer"]
    CC --> CL["ClockCanvasLayer"]
    CC --> DD["DigitalDisplay"]
    CC --> TM["TeachingModeOverlay"]
    TM --> TimeM["TimeMode"]
    TM --> AngleM["AngleMode"]
    TM --> FracM["FractionMode"]
    TM --> QuizM["QuizMode"]
    TM --> SWM["StopwatchMode"]
    CP --> MS["ModeSelector"]
    CP --> Ctrl["ClockControls"]
    CP --> SP["StylePanel"]
    QuizM --> NK["NumericKeyboard"]
```

### 测验模式状态机

```mermaid
stateDiagram-v2
    [*] --> idle : 进入 Quiz Mode
    idle --> questioning : startSession() + generateQuestion()
    questioning --> correct : submitAnswer() 误差 ≤ 1min
    questioning --> wrong1 : submitAnswer() 误差 > 1min (第1次)
    wrong1 --> correct : submitAnswer() 误差 ≤ 1min
    wrong1 --> wrong2 : submitAnswer() 误差 > 1min (第2次)
    wrong2 --> showHint : 显示正确答案提示
    showHint --> questioning : nextQuestion()
    correct --> questioning : nextQuestion()
    questioning --> idle : endSession()
```

