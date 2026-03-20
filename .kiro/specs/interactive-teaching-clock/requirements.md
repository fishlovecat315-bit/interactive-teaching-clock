# 需求文档

## 简介

交互式教学时钟（Interactive Teaching Clock）是一个面向小学教师、学生自学和家长辅导的网页工具，旨在通过可视化、可交互的模拟时钟帮助学习者理解时间、角度和分数等数学概念。

本工具以 [visnos.com/demos/clock](https://www.visnos.com/demos/clock) 为竞品参考，目标是在性能、功能完整性和教学交互体验三个维度全面超越竞品：
- **更快**：首屏加载 < 1s，动画流畅 ≥ 60fps，无卡顿，支持 PWA 离线使用
- **更完善**：覆盖竞品全部功能，并新增测验模式、计时器、触屏优先设计、PWA、SEO 优化等
- **更具教学性**：提供结构化教学模式、即时反馈、可视化辅助，降低教师备课成本

主要使用场景：课堂大屏投影（教师端）和学生个人移动设备自学（移动端优先）。

---

## 词汇表

- **Clock（时钟）**：网页中渲染的模拟时钟组件
- **Hour_Hand（时针）**：指示小时的指针
- **Minute_Hand（分针）**：指示分钟的指针
- **Second_Hand（秒针）**：指示秒的指针
- **Digital_Display（数字显示）**：以数字形式显示当前时间的组件
- **Time_Mode（时间模式）**：教授时间读取与经过时间概念的教学模式
- **Angle_Mode（角度模式）**：展示时针与分针夹角或从12点方向角度的教学模式
- **Fraction_Mode（分数模式）**：将时钟扇形映射为分数和百分比的教学模式
- **Quiz_Mode（测验模式）**：系统出题、学生作答并获得即时反馈的练习模式
- **Stopwatch_Mode（计时器模式）**：秒表/倒计时功能模式
- **Style_Panel（样式面板）**：用于配置时钟外观的控制面板
- **Protractor（量角器）**：角度模式中叠加在时钟上的量角器图形
- **Snap（吸附）**：指针拖动时自动对齐到最近刻度的行为
- **Real_Time（实时模式）**：时钟跟随系统时间自动走动的模式
- **Validator（验证器）**：测验模式中判断学生答案正确性的逻辑组件
- **PWA（渐进式网页应用）**：支持离线使用和安装到主屏幕的网页技术
- **i18n（国际化）**：支持多语言界面的技术架构

---

## 需求

### 需求 1：模拟时钟渲染

**用户故事：** 作为教师，我希望看到一个清晰、美观的模拟时钟，以便在课堂上直观展示时间概念。

#### 验收标准

1. THE Clock SHALL 在页面加载完成后 500ms 内完成首次渲染并显示当前时间。
2. THE Clock SHALL 以 SVG 或 Canvas 渲染，确保在任意分辨率下保持清晰无锯齿。
3. THE Clock SHALL 显示时针、分针、秒针，三根指针颜色可独立配置。
4. THE Clock SHALL 显示 60 个分钟刻度线和 12 个小时刻度线，刻度线粗细可配置。
5. THE Clock SHALL 在表盘上显示 1–12 的数字标注，数字显示可开关。
6. WHEN 用户拖动 Hour_Hand 或 Minute_Hand，THE Clock SHALL 实时更新指针位置和 Digital_Display 中的时间值。
7. WHEN 用户拖动 Second_Hand，THE Clock SHALL 实时更新秒针位置。
8. IF 用户设备为触屏设备，THEN THE Clock SHALL 支持触摸拖动指针，触摸响应延迟不超过 16ms。
9. THE Clock SHALL 以不低于 60fps 的帧率渲染指针动画。
10. WHERE Snap 功能已启用，THE Clock SHALL 在用户释放指针时将其吸附到最近的分钟刻度位置。
11. THE Clock SHALL 在移动端自适应屏幕宽度，时钟直径不小于屏幕宽度的 80%。

---

### 需求 2：数字时钟显示

**用户故事：** 作为教师，我希望在模拟时钟旁边显示数字时间，以便学生同时看到模拟和数字两种时间表示形式。

#### 验收标准

1. THE Digital_Display SHALL 默认显示在时钟上方，格式为 HH:MM:SS。
2. WHEN 用户切换到12小时制，THE Digital_Display SHALL 显示 AM 或 PM 后缀。
3. WHEN 用户切换到24小时制，THE Digital_Display SHALL 显示 00:00–23:59 格式，不显示 AM/PM。
4. WHEN Clock 上的指针被拖动，THE Digital_Display SHALL 在 16ms 内同步更新显示值。
5. WHEN 用户关闭 Digital_Display，THE Clock SHALL 隐藏数字显示区域，不影响模拟时钟功能。
6. THE Digital_Display SHALL 字体大小不小于 32px，确保课堂投影可读。

---

### 需求 3：实时时间模式

**用户故事：** 作为教师，我希望时钟能显示真实的当前时间，以便在课堂开始时展示实际时间。

#### 验收标准

1. WHEN 用户启用 Real_Time 模式，THE Clock SHALL 每秒更新一次，与系统时间保持同步，误差不超过 100ms。
2. WHEN Real_Time 模式激活，THE Clock SHALL 禁用手动拖动指针功能，防止时间被意外修改。
3. WHEN 用户退出 Real_Time 模式，THE Clock SHALL 保持退出时的时间，允许手动操作。
4. IF 系统时间获取失败，THEN THE Clock SHALL 显示错误提示并回退到手动模式。

---

### 需求 4：时间模式（Time Mode）

**用户故事：** 作为教师，我希望有专门的时间教学模式，以便帮助学生理解时间读取和经过时间的概念。

#### 验收标准

1. WHEN 用户进入 Time_Mode，THE Clock SHALL 显示当前时间对应的小时数和分钟数文字说明（如"3小时 15分钟"）。
2. WHEN 用户在 Time_Mode 中拖动指针，THE Clock SHALL 实时更新经过的小时数和分钟数显示。
3. THE Clock SHALL 在 Time_Mode 中以扇形填充可视化展示从12点到分针位置经过的分钟数。
4. THE Clock SHALL 在 Time_Mode 中同时以进度条展示分钟数占一小时的比例。
5. WHEN 用户设置起始时间并拖动分针到结束时间，THE Clock SHALL 计算并显示两个时间之间经过的分钟数和小时数。
6. IF 经过时间跨越午夜，THEN THE Clock SHALL 正确计算跨日时间差，结果不为负数。

---

### 需求 5：角度模式（Angle Mode）

**用户故事：** 作为数学教师，我希望时钟能展示角度概念，以便将时钟与几何知识结合教学。

#### 验收标准

1. WHEN 用户进入 Angle_Mode，THE Clock SHALL 在表盘上叠加显示 Protractor（量角器）图形。
2. WHEN 用户在 Angle_Mode 中拖动指针，THE Clock SHALL 同时实时显示以下两个角度值：
   - 从12点方向顺时针到分针的角度（0°–360°）
   - 时针与分针之间的夹角（0°–180°）
3. THE Clock SHALL 在 Angle_Mode 中以两条不同颜色的弧线（Arc）分别可视化标注上述两个角度范围。
4. THE Clock SHALL 角度数值精确到小数点后一位（如 127.5°）。
5. WHERE Angle_Arc 功能已启用，THE Clock SHALL 显示带颜色填充的角度弧线，颜色可配置。
6. WHEN 用户在 Angle_Mode 中拖动指针，THE Clock SHALL 在 16ms 内更新弧线和角度数值显示。

---

### 需求 6：分数模式（Fraction Mode）

**用户故事：** 作为数学教师，我希望时钟能展示分数概念，以便帮助学生理解分数与圆形的关系。

#### 验收标准

1. WHEN 用户进入 Fraction_Mode，THE Clock SHALL 从12点位置到分针位置绘制扇形区域。
2. WHEN 用户在 Fraction_Mode 中拖动分针，THE Clock SHALL 实时更新扇形区域和分数显示，动画过渡时间不超过 100ms。
3. THE Clock SHALL 在 Fraction_Mode 中同时显示：
   - 未化简分数（如 15/60）
   - 最简分数（如 1/4）
   - 带分数（如分针在30分以上时显示为带分数形式）
   - 对应百分比（如 25.0%），精确到小数点后一位
4. WHEN 分针位于整点位置，THE Clock SHALL 正确显示对应分数（如 0/60 = 0，60/60 = 1）。
5. WHERE 分数分隔线功能已启用，THE Clock SHALL 在表盘上绘制将圆等分的分隔线（如四等分、十二等分）。

---

### 需求 7：测验模式（Quiz Mode）

**用户故事：** 作为教师，我希望有测验功能，以便学生通过拨动指针练习读取时间，并获得即时反馈。

#### 验收标准

1. WHEN 用户进入 Quiz_Mode，THE Clock SHALL 随机生成一个目标时间并以文字形式显示（如"请将时钟拨到 3:45"）。
2. WHEN 学生拨动指针并提交答案，THE Validator SHALL 判断学生设置的时间与目标时间的误差。
3. WHEN 学生答案与目标时间误差在 ±1 分钟以内，THE Validator SHALL 显示"正确"反馈并播放视觉动效。
4. WHEN 学生答案与目标时间误差超过 ±1 分钟，THE Validator SHALL 显示"再试一次"提示，不直接给出答案。
5. WHEN 学生连续答错 2 次，THE Validator SHALL 显示正确答案的提示（如高亮目标位置）。
6. THE Clock SHALL 在 Quiz_Mode 中记录本次会话的答题次数和正确率。
7. WHEN 用户点击"下一题"，THE Clock SHALL 生成新的随机目标时间，重置指针到12点位置。
8. WHERE 难度设置为"整点"，THE Clock SHALL 只生成整点时间题目（如 1:00, 2:00）。
9. WHERE 难度设置为"5分钟间隔"，THE Clock SHALL 只生成5分钟倍数的时间题目。
10. WHERE 难度设置为"任意时间"，THE Clock SHALL 生成任意分钟的时间题目。

---

### 需求 8：计时器与秒表（Stopwatch Mode）

**用户故事：** 作为教师，我希望有计时器和秒表功能，以便在课堂上展示时间流逝和进行限时练习。

#### 验收标准

1. THE Stopwatch_Mode SHALL 提供正计时（秒表）功能：从 00:00 开始向上计时。
2. THE Stopwatch_Mode SHALL 提供倒计时功能：用户设置目标时长，从设定时间向下计时至 00:00。
3. WHEN 用户点击"开始"，THE Stopwatch_Mode SHALL 开始计时，精度为 1 秒。
4. WHEN 用户点击"暂停"，THE Stopwatch_Mode SHALL 暂停计时并保留当前计时值。
5. WHEN 用户点击"重置"，THE Stopwatch_Mode SHALL 将计时器归零。
6. WHEN 倒计时归零，THE Stopwatch_Mode SHALL 播放视觉提示动效并显示"时间到"提示。
7. THE Stopwatch_Mode SHALL 在时钟表盘上以扇形填充可视化展示已经过的时间比例。
8. WHEN 计时器运行时，THE Digital_Display SHALL 同步显示当前计时值。

---

### 需求 9：随机时间生成

**用户故事：** 作为教师，我希望能快速生成随机时间，以便在课堂上快速出题而无需手动设置。

#### 验收标准

1. WHEN 用户点击随机生成按钮，THE Clock SHALL 在 200ms 内将指针动画过渡到新的随机时间位置。
2. THE Clock SHALL 随机生成的时间在 00:00–11:59 范围内均匀分布（模拟时钟12小时制）。
3. WHERE Snap 功能已启用，THE Clock SHALL 随机生成的时间吸附到最近的分钟刻度。
4. WHEN 用户连续点击随机生成，THE Clock SHALL 保证连续两次生成的时间不相同。

---

### 需求 10：样式定制

**用户故事：** 作为教师，我希望能自定义时钟的外观，以便适应不同的课堂环境和教学需求。

#### 验收标准

1. THE Style_Panel SHALL 提供时针、分针、秒针颜色的独立配置选项。
2. THE Style_Panel SHALL 提供表盘背景色、外圈颜色、内圈颜色的配置选项。
3. THE Style_Panel SHALL 提供数字标注颜色和字体大小的配置选项。
4. THE Style_Panel SHALL 提供刻度线粗细（细/粗）和颜色的配置选项。
5. WHEN 用户修改任意样式配置，THE Clock SHALL 在 100ms 内实时预览更新效果。
6. THE Style_Panel SHALL 提供 6 套预设主题，包括：
   - 经典课堂（暖色调，适合日常教学）
   - 简约黑白（高对比度黑白，适合打印投影）
   - 夜间模式（深色背景，适合暗室投影）
   - 彩虹儿童（鲜艳色彩，适合低年级学生）
   - 粉笔黑板（黑板绿背景，粉笔白指针）
   - 高对比度（超高对比度，适合视力较弱用户）
7. WHEN 用户选择预设主题，THE Clock SHALL 在 200ms 内应用该主题的全部样式配置。
8. THE Style_Panel SHALL 将用户的样式配置持久化到 localStorage，页面刷新后自动恢复。
9. IF localStorage 读取失败，THEN THE Style_Panel SHALL 回退到默认主题，不显示错误。

---

### 需求 11：全屏模式

**用户故事：** 作为教师，我希望时钟能全屏显示，以便在课堂投影仪上清晰展示。

#### 验收标准

1. WHEN 用户点击全屏按钮，THE Clock SHALL 调用浏览器全屏 API 进入全屏模式。
2. WHEN 进入全屏模式，THE Clock SHALL 自动缩放时钟尺寸以填充屏幕，保持宽高比。
3. WHEN 用户按下 ESC 键或点击退出全屏按钮，THE Clock SHALL 退出全屏并恢复原始布局。
4. IF 浏览器不支持全屏 API，THEN THE Clock SHALL 显示提示信息，建议用户使用浏览器的缩放功能。
5. WHEN 全屏模式下窗口尺寸变化，THE Clock SHALL 在 200ms 内重新计算并调整时钟尺寸。

---

### 需求 12：控制面板

**用户故事：** 作为教师，我希望有直观的控制面板，以便快速切换功能和模式。

#### 验收标准

1. THE Clock SHALL 提供"实时时间"、"重置"、"自动播放"、"吸附分钟"、"角度弧线"控制按钮。
2. WHEN 用户点击"重置"按钮，THE Clock SHALL 将时针和分针重置到12:00位置，秒针重置到0秒。
3. WHEN 用户点击"自动播放"按钮，THE Clock SHALL 以1倍速自动推进时间，每秒更新一次。
4. WHEN 自动播放激活时，THE Clock SHALL 显示暂停按钮，点击后停止自动播放。
5. THE Clock SHALL 控制面板在移动端折叠为底部抽屉式菜单，不遮挡时钟主体。
6. WHEN 用户切换教学模式（Time/Angle/Fraction/Quiz/Stopwatch），THE Clock SHALL 在 300ms 内完成模式切换并更新界面。
7. THE Clock SHALL 在移动端提供触摸友好的按钮尺寸（最小点击区域 44×44px）。

---

### 需求 13：PWA 与离线支持

**用户故事：** 作为学生，我希望在没有网络的情况下也能使用时钟工具，以便在任何环境下自学。

#### 验收标准

1. THE Clock SHALL 注册 Service Worker，缓存所有核心资源（HTML、CSS、JS、字体、图标）。
2. WHEN 用户在无网络环境下访问，THE Clock SHALL 从缓存加载并正常运行所有功能。
3. THE Clock SHALL 提供 Web App Manifest，支持用户将应用安装到手机主屏幕。
4. THE Clock SHALL Manifest 中包含应用名称、图标（至少 192×192 和 512×512）、主题色和启动画面配置。
5. WHEN 应用有新版本发布，THE Clock SHALL 在后台静默更新 Service Worker 缓存，下次启动时生效。
6. IF 网络恢复，THEN THE Clock SHALL 自动检查并更新缓存资源，不中断当前使用。

---

### 需求 14：SEO 优化

**用户故事：** 作为产品运营者，我希望工具能被搜索引擎良好收录，以便更多教师和家长通过搜索发现并使用。

#### 验收标准

1. THE Clock SHALL 页面包含完整的 HTML meta 标签：title、description、keywords、canonical URL。
2. THE Clock SHALL 支持 Open Graph 协议标签，确保在社交媒体分享时显示正确的标题、描述和预览图。
3. THE Clock SHALL 页面 HTML 结构使用语义化标签（header、main、nav、section 等），便于搜索引擎解析。
4. THE Clock SHALL 提供 sitemap.xml 和 robots.txt 文件。
5. THE Clock SHALL 核心内容（标题、描述、功能说明）在 HTML 源码中静态可见，不依赖 JavaScript 渲染。
6. THE Clock SHALL 页面加载性能满足 Google Core Web Vitals 标准：LCP < 2.5s，FID < 100ms，CLS < 0.1。
7. THE Clock SHALL 支持结构化数据（Schema.org），标注为教育工具类型（EducationalApplication）。

---

### 需求 15：国际化与本地化

**用户故事：** 作为非英语母语的教师，我希望界面支持中文，以便降低使用门槛，同时保留未来扩展更多语言的能力。

#### 验收标准

1. THE Clock SHALL 默认根据浏览器语言设置自动选择界面语言（中文或英文）。
2. THE Clock SHALL 支持中文（简体）和英文两种界面语言作为初始版本。
3. WHEN 用户手动切换语言，THE Clock SHALL 在 200ms 内更新所有界面文字，不刷新页面。
4. THE Clock SHALL 时间格式遵循所选语言的本地化习惯（中文使用"上午/下午"，英文使用"AM/PM"）。
5. THE Clock SHALL 所有界面文字通过 i18n 配置文件管理，新增语言只需添加对应语言包，无需修改业务代码。
6. THE Clock SHALL 语言切换入口在界面上始终可见，方便用户随时切换。

---

### 需求 16：性能需求

**用户故事：** 作为用户，我希望工具加载快速、运行流畅，以便在课堂上不因技术问题中断教学。

#### 验收标准

1. THE Clock SHALL 首屏完全加载时间（FCP）不超过 1000ms（在标准 4G 网络条件下）。
2. THE Clock SHALL 所有 JS/CSS 资源总大小不超过 200KB（gzip 压缩后）。
3. THE Clock SHALL 指针拖动交互的输入延迟不超过 16ms（对应 60fps）。
4. THE Clock SHALL 在 Chrome、Firefox、Safari、Edge 最新两个主要版本上正常运行。
5. THE Clock SHALL 在 iOS 14+ 和 Android 10+ 的移动浏览器上正常运行。
6. WHILE 时钟动画运行，THE Clock SHALL CPU 占用率不超过 10%（在现代中端设备上）。
7. THE Clock SHALL 在移动端低端设备（如 2GB RAM 的 Android 手机）上保持 ≥ 30fps 的动画帧率。

---

## 正确性属性（用于属性测试）

以下属性用于属性测试（Property-Based Testing），验证系统核心逻辑的正确性。

### 属性 1：时间与角度的双向转换（往返属性）

对于任意合法时间值 `(h, m)`（0 ≤ h < 12，0 ≤ m < 60）：
- 将时间转换为指针角度，再将角度转换回时间，结果应与原始时间等价（误差 ≤ 0.5 分钟）。
- 形式化：`angle_to_time(time_to_angle(h, m)) ≈ (h, m)`

### 属性 2：分数化简的正确性（不变量）

对于任意分针位置 `m`（0 ≤ m < 60）：
- 化简后的分数 `p/q` 满足：`p/q = m/60`，且 `gcd(p, q) = 1`。
- 化简操作是幂等的：对已化简分数再次化简，结果不变。
- 带分数转换正确：当 `m > 0` 时，带分数的整数部分为 `floor(m/60)`，分数部分为 `(m mod 60)/60` 的最简形式。

### 属性 3：角度计算的范围约束（不变量）

对于任意时针和分针位置：
- 从12点方向到分针的顺时针角度始终在 [0°, 360°) 范围内。
- 时针与分针之间的夹角始终在 [0°, 180°] 范围内。
- 两个角度值同时显示时，均满足各自的范围约束。

### 属性 4：经过时间计算的正确性（模型测试）

对于任意起始时间 `t1` 和结束时间 `t2`：
- 经过时间 = `t2 - t1`（分钟数），结果应与直接计算一致。
- 若 `t2 < t1`，经过时间应为 `t2 + 24*60 - t1`（跨日情况）。
- 经过时间始终为非负数。

### 属性 5：随机时间生成的均匀性（统计属性）

对于大量随机生成的时间样本（N ≥ 1000）：
- 生成的时间在 [0, 720) 分钟范围内（12小时制）的分布应通过卡方检验（p > 0.05）。
- 连续两次生成的时间不相同（无重复属性）。

### 属性 6：样式配置的序列化往返（往返属性）

对于任意合法的样式配置对象 `config`：
- 序列化到 JSON 再反序列化，结果应与原始配置对象深度相等。
- 形式化：`deserialize(serialize(config)) == config`

### 属性 7：吸附行为的幂等性（幂等属性）

对于任意指针角度 `θ`，在 Snap 模式下：
- 对角度执行一次吸附操作与执行两次吸附操作，结果相同。
- 形式化：`snap(snap(θ)) == snap(θ)`

### 属性 8：计时器精度（不变量）

对于秒表/倒计时功能：
- 计时器在运行 N 秒后，显示的时间值与实际经过时间的误差不超过 ±1 秒。
- 倒计时归零后，计时值不会变为负数。
- 暂停后恢复计时，累计时间 = 暂停前时间 + 恢复后新增时间。

### 属性 9：i18n 文本完整性（不变量）

对于所有支持的语言包：
- 每个语言包包含的翻译键集合与默认语言包（英文）的键集合完全相同，不存在缺失键。
- 形式化：`keys(lang_pack) == keys(default_pack)` 对所有已注册语言成立。
