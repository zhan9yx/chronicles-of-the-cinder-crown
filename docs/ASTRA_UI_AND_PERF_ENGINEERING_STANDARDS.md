# 烬冠之门｜UI 视觉、实时光影与性能防退化工程规范

> **权威基线**：`main@a812503`（GPT 6.3 Astra High 重构基线，配套架构说明见 [`docs/ASTRA_UI_LIGHTING_PERF_AND_NEXT_STEPS.md`](ASTRA_UI_LIGHTING_PERF_AND_NEXT_STEPS.md)）。  
> **适用对象**：本仓所有后续本地与云端开发 Agent（Track A / B / C / 界面 / 渲染 / 工具链）。  
> **自动门禁**：每次改动 `src/ui/**` 或 `src/engine/**` 前后，必须通过 `npm run eng:astra-standards`（以及 `node --test tests/wp/L11-01/*.test.js` 与 `node --test tests/wp/ASTRA-REBUILD/*.test.js`）。

任何新增 UI、修改着色器或扩展引擎渲染逻辑，都必须沿用本规范，**严禁回退或堆积低质量代码（运行时拼 `<style>`、`!important` 覆盖大战、高斯模糊、每帧 GC 分配、无条件刷新阴影、批量创建 `THREE.PointLight` 等）**，避免 Astra 基线建立的视觉层次与性能优化付诸东流。

---

## 一、UI 视觉体系与架构铁律（灰帆港原创体系）

### 1.1 精确色彩令牌与四层视觉分工

主视觉体系取自**灰帆港落日（Freeport at sundown）**，所有色彩令牌的唯一真相源为 [`src/ui/design/tokens.css`](../src/ui/design/tokens.css)。新增或改造界面时，**必须直接消费 `tokens.css` 中已声明的真实 CSS 变量**，严禁硬编码孤立色值，也严禁引用未在 `tokens.css` 中注册的假别名（如未声明的 `--cc-deep`、`--cc-vermilion`、`--cc-apricot`）。

| 视觉层级 | 真实 CSS 令牌（`tokens.css`） | 精确色值 | 职责与适用场景 |
| --- | --- | --- | --- |
| **深海青导航层** | `--cc-night`<br>`--cc-sea`<br>`--cc-shoal`<br>`--cc-hairline`<br>`--cc-overlay` | `#091c25`<br>`#12303a`<br>`#21434a`<br>`rgba(180,222,212,.23)`<br>`linear-gradient(110deg,#061820ef,#11252cd6)` | 导航栏、竖排章节脊、全屏遮罩、弹窗外框、HUD 岛屿实底（`--hud-plate: #071c25ed`）、次级按钮底与极细青灰分隔线 |
| **暖纸正文与阅读层** | `--cc-paper`<br>对开铭刻页底<br>`--cc-ink`<br>`--cc-rule` | `#f1e6ca`<br>`#e7d9b8`<br>`#213338`<br>`rgba(47,67,62,.24)` | 严格限定于阅读型正文区：行旅手札（`.cc-notes`）、器物铭刻（`.cc-imprint`）、卷宗纸页（`.crpg-parchment-folio`）与纸面分隔线，与深海青导航层形成“导航暗、正文亮”的明确阅读分层 |
| **朱红焦点操作层** | `--cc-rust`<br>`--cc-flame`<br>（基础兼容 `--cc-accent-crimson`） | `#943826`<br>`#ff855e`<br>（`#A8382B`） | 当前焦点菜单剑刃（`#b63e27f7` 至 `#ac462bb8` 渐变）、激活章节标签（`#983622` 至 `#b54a30`）、焦点指示线、蜡印徽记、暖纸朱批与图标、战斗回合结束钮、选中态顶边高亮 |
| **浅杏高光与主按钮层** | `--cc-ochre`<br>`--cc-salt`<br>`--cc-mist`<br>`--cc-verdigris`<br>（基础兼容 `--cc-accent-ember`） | `#ffcf8c`<br>`#fff4d9`<br>`#b2c9ca`<br>`#8de1cf`<br>（`#E2B86C`） | 浅杏 `--cc-ochre` 用于冠火纹章、标题副标、小地图金框与主确认按钮底（配 `--cc-night` 深字）；`--cc-salt` 为深海底主文字；`--cc-mist` 为次要说明与禁用前态；`--cc-verdigris` 铜绿用于个人野外标识、步骤完成态与激活开关 |

> **兼容层说明**：`tokens.css` 上半段保留了 WP-04-01 / L9-3 基础石墨青铜变量（`--cc-surface-0..2`、`--cc-text-primary..muted`、`--cc-z-canvas..system-overlay` 等），供既有组件与 `legacy-overrides.css` 稳定映射。所有新绘制页面优先使用灰帆港落日层令牌（`--cc-night` / `--cc-sea` / `--cc-shoal` / `--cc-paper` / `--cc-ink` / `--cc-rust` / `--cc-flame` / `--cc-ochre` / `--cc-salt` / `--cc-mist` / `--cc-verdigris`），不得混搭重金属厚边框和花哨发光特效。

#### WCAG 2.1 AA 对比度红线（实测基线）

所有正文、按钮文字与标签文字对比度必须 **`>= 4.5:1`**（大号标题与图标边界 **`>= 3.0:1`**）。灰帆港令牌组合实测对比度如下：

| 前景 / 背景组合 | 实测对比度 | 达标等级 | 典型用途 |
| --- | ---: | --- | --- |
| `--cc-salt` (`#fff4d9`) / `--cc-night` (`#091c25`) | `15.94:1` | AAA | 深海底主文案、标题文字 |
| `--cc-salt` (`#fff4d9`) / `--cc-sea` (`#12303a`) | `12.71:1` | AAA | 弹窗主体、卡片内容 |
| `--cc-night` (`#091c25`) / `--cc-ochre` (`#ffcf8c`) | `12.09:1` | AAA | 浅杏主确认按钮（`.w8-bronze-btn` / 向导下一步） |
| `--cc-verdigris` (`#8de1cf`) / `--cc-night` (`#091c25`) | `11.46:1` | AAA | 个人野外标识、状态标签 |
| `--cc-ink` (`#213338`) / `--cc-paper` (`#f1e6ca`) | `10.60:1` | AAA | 暖纸手札正文 |
| `--cc-mist` (`#b2c9ca`) / `--cc-night` (`#091c25`) | `10.05:1` | AAA | 深海底次要元信息 |
| `--cc-ink` (`#213338`) / `#e7d9b8` | `9.41:1` | AAA | 器物铭刻对页正文 |
| `--cc-mist` (`#b2c9ca`) / `--cc-sea` (`#12303a`) | `8.02:1` | AAA | 卡片辅助说明 |
| `--cc-flame` (`#ff855e`) / `--cc-night` (`#091c25`) | `7.28:1` | AAA | 焰红焦线与章节序号 |
| `--cc-salt` (`#fff4d9`) / `--cc-rust` (`#943826`) | `6.73:1` | AA+ | 朱红激活分栏、蜡印标签、关闭钮悬停 |
| `--cc-rust` (`#943826`) / `--cc-paper` (`#f1e6ca`) | `5.93:1` | AA | 暖纸标题图标、朱批与标签名 |

#### 排版、纹章与动效规范

- **字族与禁等宽红线（2026-12-24 用户强制规范）**：标题用 `--cc-display`（宋体衬线），正文与控件用 `--cc-copy`（无衬线），字号使用 `--cc-label` (`12px`)、`--cc-reading` (`clamp(14px,1.02vw,17px)`)、`--cc-heading` (`clamp(20px,1.7vw,29px)`)。**Avoid using mono font in UI.** 全仓玩家向游戏界面与 Web 展馆前端均**禁止使用等宽字体（`monospace` / `ui-monospace` / 等宽主题字体）**，仅默认隐藏的开发者调试日志/代码视图可例外。
- **信息克制与布局自解释红线（2026-12-24 用户强制规范）**：**Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.** 禁止在面板、卡片、控件、HUD 与角色工坊中堆砌多余的次级小标签、副标眉注与解释性说明文字；必须通过清晰的网格对齐、留白、分组与层级关系让界面自己说话。
- **冠火纹章复用**：标题屏与卷宗脊柱共享 [`src/ui/design/CrownMark.js`](../src/ui/design/CrownMark.js) 的 `crownMark()` 单一 SVG 轮廓，禁止在各面板重复复制粘贴多份变体 SVG。
- **低开销合成动效**：交互过渡统一采用 `--cc-ease` (`170ms cubic-bezier(.22,.86,.32,1)`)，仅驱动 GPU 合成属性（`transform`、`opacity`、`background`、`box-shadow` 微线），不触发布局重排，且受 `accessibility.css` 中的 `@media (prefers-reduced-motion: reduce)` 全局约束。
- **Z-Index 阶梯**：严格遵守 `tokens.css` 与 `src/contracts/UI.d.ts` 的 `0..800` 阶梯（`canvas: 0` / `world-markers: 100` / `hud: 200` / `panel: 300` / `modal-backdrop: 400` / `modal: 500` / `popover: 600` / `toast: 700` / `system-overlay: 800`），严禁写 `z-index: 99999`。

---

### 1.2 单一静态样式入口铁律

1. **唯一静态总入口**：应用与预览页只通过 [`src/ui/SvgIconsAndTheme.css`](../src/ui/SvgIconsAndTheme.css) 静态加载整套样式，内部按严格级联顺序 `@import` `src/ui/design/*.css` 各功能分层（`tokens.css` → `typography.css` → 功能域样式 → `components.css` → `crpg-tactile-craft.css` → `opening.css` / `creator.css` → `motion.css` → `accessibility.css` → `legacy-overrides.css`）。
2. **入口文件体积红线**：`src/ui/SvgIconsAndTheme.css` 必须保持模块化精简，**硬上限 `<= 32 KB`（建议保持 `<= 24 KB`，当前 `14.8 KB`）**，严防再次退化为旧版 `297 KB` 巨型单文件。新增业务模块的样式请独立放在 `src/ui/design/<domain>.css` 并在总入口按层导入。
3. **严禁 JS 运行时拼接大段 `<style>`**：业务模块（`src/ui/**`）禁止调用 `document.createElement('style')` 或在模板字符串中内联 `<style>...</style>` 写入整套组件 CSS。独立测试宿主若需按需挂载样式表，只能复用 [`src/ui/design/ThemeLink.js`](../src/ui/design/ThemeLink.js) 的 `ensureThemeLink()` / `THEME_IMPORT`（仅 `src/ui/design/DesignSystem.js` 保留底层受控工具入口）。
4. **零未授权 `!important`**：除 [`src/ui/design/accessibility.css`](../src/ui/design/accessibility.css) 末尾 `@media (prefers-reduced-motion: reduce)` 的 4 条无障碍兜底声明外，**全仓 CSS 严禁使用 `!important`**。显隐状态（`.is-hidden`、`[hidden]`）与模式切换（`#crpg-ui-layer.mode-title`、`.mode-dialogue`）必须通过文件末尾的复合选择器级联自然胜出。
5. **零模糊滤镜（Zero Blur / Backdrop-Filter）**：全仓 CSS 与内联样式严格 **0 处 `backdrop-filter`**、**0 处 CSS `blur()`**。所有遮罩与浮层采用高不透明度实色/微渐变底配合单层克制投影 `--cc-lift`，彻底杜绝 macOS Retina / Tauri WebView 下玻璃拟态离屏合成掉帧。

---

### 1.3 交互、数据洁癖与信息密度铁律

1. **纯图标 `×` 关闭钮，严禁 `[Esc]` 废字**：
   - 全仓弹窗关闭按钮统一使用 `button.crpg-close-medallion` + `renderCloseMedallionSvgHtml()`（`40×40px` 圆形，必带 `aria-label="关闭"`、`title="关闭"`，并保留原有 `data-*-close` 钩子与键盘 `Escape` 监听）。
   - **严禁出现 `合上卷宗 [Esc]`、`合上手札 [Esc]`、`合上终卷 [Esc]` 或任何带 `[Esc]` 键帽废字的关闭按钮文案**。
2. **零“点亮/未点亮”清单图鉴与零空计数格**：
   - 手札（[`src/ui/panels/DiscoveryCodexAndProvenancePanel.js`](../src/ui/panels/DiscoveryCodexAndProvenancePanel.js)）与鱼拓（[`src/ui/GuildFishingCookingTradeUI.js`](../src/ui/GuildFishingCookingTradeUI.js)）遵循**纯亲历叙事原则**：只展示当前角色真实经历、真实目击或真实捕获的条目。
   - 合并数据源后必须去重，丢弃 `discovered === false`、`witnessed === false` 与明确属于其他 `passportId` 的条目；空分类不渲染页签；切换角色时同步清空铭刻、待领匣、地契与蓝图视图。
   - **严禁**出现 `已点亮`、`未点亮`、`图鉴进度`、`X / Y` 总量分母、未捕获占位卡（`未录潜鳞`、`is-unknown`）或 `(0)` 零计数徽标。
3. **零隐藏数值与原始好感数字泄漏**：
   - 严禁向 DOM 属性、文本节点或玩家可见提示中输出 `hiddenFortune` 及其子字段名/浮点值（`baseLuck`、`karmaEcho`、`effectiveLuck` 等）；幸运占象必须且只能通过 `HiddenLuckService.getPublicFortuneView()` 转为定性星兆文案，并满足 `assertZeroHiddenFortuneLeakage`。
   - 严禁向玩家展示原始好感数值（如 `好感度 75`），对话界面只呈现定性态度标签（`.v19-ots-demeanor-pill`）。
4. **双位面清晰视觉区分与真实联机态**：
   - **共享核心区**（`w8-realm-chip--hub` / `is-realm-hub`）：浅杏色 `--cc-ochre` + 提灯图标 + 暖褐底，文案明确“联机可见”。
   - **个人野外**（`w8-realm-chip--wild` / `is-realm-wild`）：铜绿色 `--cc-verdigris` + 松门图标 + 幽青底，文案明确“邀友可入”。
   - 联机大厅必须展示真实连接快照，严禁在离线或预览模式下伪造公网在线人数。
5. **HUD 遮挡率上限与创角转台预算**：
   - 严格守住 [`src/ui/hud/HudLayoutMetrics.js`](../src/ui/hud/HudLayoutMetrics.js) 中的 `LIVE_HUD_BUDGETS`：
     * **探索态常驻遮挡 `<= 14%`**（当前 1280×800 / 1440×900 / 1920×1080 规范矩形实测为 `8.40%` / `6.71%` / `4.19%`）；
     * **战斗态常驻遮挡 `<= 22%`**（当前实测 `20.41%` / `16.13%` / `10.08%`，长先攻队列横向滚动不撑高）；
     * HUD 岛屿间重叠数 `=== 0`，屏幕中心 50% 观察区遮挡 `=== 0`；
     * 标题、创角与对话模式必须彻底隐藏探索与战斗条。
   - 创角转台（[`src/ui/hud/CreatorTurntable.js`](../src/ui/hud/CreatorTurntable.js)）作为按需申请的独立透明 WebGL2 视图，必须遵守 `<= 900,000` 像素预算、`~30 FPS` 节流、停操作 `1.45 s` 自动休眠、关闭时 `dispose() + forceContextLoss()`，无 WebGL2 时自动降级为静态肖像并隐藏旋转/焦段钮。
6. **文本洁癖**：`src/ui/**` 与 `src/engine/**` 全线保持 **0 Unicode Emoji**、**0 空格中点（禁止中点 `·` 前后留空格，必须使用紧贴中点 `·`）**、0 英文括号术语、0 `undefined`/`NaN` 字符串泄漏。

---

## 二、实时光影与 `WarmLightPool` 接入规范

### 2.1 阴影纹素对齐与脏标记提交规范

核心实现位于 [`src/engine/SceneRenderer3D.js`](../src/engine/SceneRenderer3D.js) 与 [`src/engine/RenderBudget.js`](../src/engine/RenderBudget.js)。

1. **紧凑四档太阳半宽 + 滞回**：
   - `SHADOW_ZOOM_TIERS` 近到远四级半宽已收紧为 **`28 / 46 / 70 / 94 m`**（全城远景 `118 m`），配合 `SHADOW_TIER_HYSTERESIS_M = 1.5 m` 防止缩放边界抖动，近景每米线性纹素密度较旧版提升 50%（标准档实测约 `5.90 cm/texel`）。禁止无故把近档半宽改回 `42+ m` 摊薄阴影锐度。
2. **光空间三轴纹素量化**：
   - `updateShadowFrustumTracking` 构造太阳光正交基 `_shadowLightRight`、`_shadowLightUp`、`_shadowLightDir`，按 `shadowTexelSize = (frustumHalf * 2.0) / mapW` 用 `Math.round(camTarget.dot(axis) / texelSize) * texelSize` 量化焦点的全部三个分量，消除大坐标或负坐标平移时的阴影边缘爬行（shimmer）。
3. **深度图与采样矩阵必须原子提交**：
   - **`updateShadowFrustumTracking` 中严禁直接调用 `sunLight.shadow.updateMatrices(this.sunLight)`**！如果在跳过深度图刷新的帧里提前改写阴影采样矩阵，静止建筑和地面阴影会出现明显“漂移/游动”。
   - 只有在 `_evaluateDirtyShadowUpdate()` 判定 `shouldUpdate === true` 后，才调用 `_commitSunShadow()`：按当前 `shadowTexelSize`、深度跨度与太阳倾角（`slope = 1 - Math.abs(_shadowLightDir.y)`）计算斜率自适应 `normalBias` 与 `bias`，再同步提交 `shadow.updateMatrices(this.sunLight)` 并设单帧 `shadowMap.needsUpdate = true`。
4. **严禁绕过 `DirtyShadowTracker`**：
   - 在 `LOW` / `STANDARD` / `HIGH` 三个默认 `shadowUpdatePolicy: 'dirty'` 档位下，`renderer.shadowMap.autoUpdate` 必须恒为 `false`。
   - **禁止**任何渲染补丁或模块每帧强设 `shadowMap.autoUpdate = true` 或无条件写 `shadowMap.needsUpdate = true`。
   - 连续缓移按当前帧耗与贴图尺寸自动以 `movementInterval = 1 / 2 / 3` 帧合并提交（不吞掉基准位）；**传送/大跳（距离平方 `>= 4`）、窗口或贴图缩放、地表/地下切层、以及显式调用 `renderBudget.markShadowsDirty(reason)` 永远立即提交**。新增动态加载建筑或开关门场景，只须在变更完成时调用一次 `markShadowsDirty('chunk-or-building')`。

---

### 2.2 体素暖色发光面与 `WarmLightPool` 接入规范

核心实现位于 [`src/engine/WarmLightPool.js`](../src/engine/WarmLightPool.js)、[`src/engine/VoxelMesherAndShaders.js`](../src/engine/VoxelMesherAndShaders.js) 与 [`src/engine/shaders/TerrainShaderFactory.js`](../src/engine/shaders/TerrainShaderFactory.js)。

1. **零新增 `THREE.PointLight`、零 Shader 重编译架构**：
   - `WarmLightPool` 通过 `WeakMap` 按 `THREE.Scene` 维护唯一一个 4 槽暖光源池（复用 16 个浮点数的 `Float32Array(16)`，对应片元着色器 `uniform vec4 uLocalFires[4]`，每槽存 `(x, y, z, intensity)`）。
   - **严禁在 `WarmLightPool.js` 或世界灯具批量构建中新增 Three.js `PointLight`**，不新增点光阴影贴图，不随灯数或昼夜改变 `customProgramCacheKey()` 或递增 `material.version`，保证编译好的 GPU Program 永久复用。
2. **让 Track C / Track B 资产自动被 `WarmLightPool` 解析聚类的标准做法**：
   - **发光通道**：体素灯笼、壁炉、暖光窗格使用 `MAT_EMISSIVE`（`0x02RRGGBB`）并搭配 `createVoxelEmissiveMaterial()`（已挂载 `material.onBeforeRender = collectLampMesh`）。
   - **暖色判据**：发光四边形顶点色必须满足 **`r >= b * 1.3` 且 `r >= g`**（例如暖琥珀/橙金/火炭色）；冷色调魔法蓝、冰青、幽绿生物荧光会被 `bakeLampAnchors` 自动跳过，不会错误投射暖橙光。
   - **法线与位置规范**：避开纯朝上顶面（`normal.y > 0.9` 会被跳过）；发光立面/斜面采用贪心网格标准的四点一 quad 格式。`bakeLampAnchors` 会自动取四点中心并沿面法线 `x/z` 外移 `0.45 m` 使邻墙与石板受光，同时对距离平方 `< 3.24`（`1.8 m`）的相邻窗格自动聚类合并，单份几何上限 32 个锚点（96 floats）。
   - **实例与世界变换自动支持**：`buildGreedyVoxelGeometry` 生成 `emissiveGeometry` 时已自动烘焙锚点；通过 `InstancedMesh` 摆放的街灯/建筑会自动应用 `getMatrixAt(n, pool.matrix)` 与 `object.matrixWorld`，无需手工注册坐标。
   - **接收面自动受光**：所有使用 `createVoxelPBRMaterial()` 的建筑/物件和 `TerrainShaderFactory` 非远景角色（`materialRole !== TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK`）已通过 `bindLanternReceiver` + `patchLanternReceiver` 绑定 `uLocalFires[4]`，在 ACES 色调映射前以 `6.5 m`（`d2 < 42.25`）软衰减混合局部漫反射与粗糙度高光。
3. **已知边界与使用纪律**：
   - `WarmLightPool` 采用已提交绘制回调收集，存在 1 帧安全延迟（省去二次场景遍历）；白天 `glow <= 0.001` 时短路跳过；相机焦点传送 `> 24 m` 立即清零残光；无局部遮挡阴影贴图（若实机出现隔墙漏光或密集窗格抢槽，优先通过资产发光面朝向、暖冷色区分和室内外分区治理，**不得盲目扩大槽位数量或塞入大量点光源**）。

---

### 2.3 `VoxelCraftKernel` 26 邻域烘焙 AO 保留铁律

- [`src/core/VoxelCraftKernel.js`](../src/core/VoxelCraftKernel.js) 在网格化阶段已为所有精雕体素面角完成 **26 邻域 4 角烘焙顶点 AO + 对角线翻转**（`AO_CURVE = [0.44, 0.65, 0.84, 1.0]`）与六向半球面色（`FACE_SHADE`），零额外三角形成本即提供扎实的结构凹槽与檐下阴影。
- `VoxelMesherAndShaders.js` 与 `WarmLightPool.js` 的 `patchLanternReceiver` 显式保证：当体素几何仅靠顶点色携带烘焙 AO（`aCavity == 0`）时，绝不反向抵消顶点色暗部；仅基于 `mvxRawAO` 与屏幕梯度 `fwidth(mvxRawAO)` 做克制缝隙强调（`ccContact`），且暖光贡献乘以 `mix(.24, 1., mvxRawAO)` 保留缝隙层次。
- **铁律**：**绝对禁止靠拉高全局环境光（`AmbientLight` / `HemisphereLight`）、提高 `uAmbientShadowFloor` / `uShadowedAlbedoFloor` 或强拉 `toneMappingExposure` 去“修亮”局部黑面**。全局抬亮会瞬间洗平所有 26 邻域烘焙 AO 与 Key:Fill 立体感；局部过暗只能从主光源倾角、暖光锚点布局或该资产自身的体素反照率/法线入手修复。

---

## 三、防“屎山代码”性能红线（保护 Astra 性能优化不被破坏）

### 3.1 热循环零 GC 分配铁律

所有每帧或高频执行函数（`update`、`render`、`tick`、`updateFrame`、`onBeforeRender`、`evaluateAndCommit`）必须坚持 **零临时堆分配**：

1. **复用 scratch 对象与参数包**：
   - `THREE.Vector3`、`THREE.Matrix4`、`THREE.Color`、`THREE.Frustum`、`Float32Array` / `Float64Array`、遍历栈数组（如 `AdaptiveQualityGovernor3D._lightTraversal`）必须声明为模块级或实例级字段，热循环内只做 `.set()` / `.copy()` / `.length = 0`。
   - 跨方法传递帧参数优先复用稳定容器对象（参照 `SceneRenderer3D._cameraUpdateOptions` / `_shaderEnvState`、`BG3CameraController._collisionFrame`、`BG3TacticalCombatCameraDirector._occlusionFrame`、`PerformanceAndCullingOptimizer3D._packets`、`HeightFogAtmosphereController._frameState`）。
   - **同步消费约定**：复用帧对象仅允许调用方在当帧同步读取；如需缓存跨帧历史记录，由采集/调试方显式浅拷贝或深拷贝，禁止为冷门调试需求让热路径每帧 `new` 对象。
2. **禁止在热循环中**：
   - `new THREE.Vector3()` / `new THREE.Matrix4()` / `new THREE.Color()` 或 `.clone()`；
   - 定义每帧重新创建的内联闭包函数（应提升为模块顶层纯函数，如 `SceneRenderer3D.js` 中的 `stepToward`、`distHour`）；
   - 调用 `JSON.stringify` 或分配无人消费的诊断/遥测快照对象（热路径调用 `setVoxelLightingAndMaterialParams(env, false)`、`syncGlobalSeasonShaderUniforms(state, false)`、`updateVoxelWaterShaderUniforms(params, false)`、`applySpatialMoodGrading(dt, snap, false)` **必须传 `snapshot = false`**，避免遍历整张材质注册表并构造返回值）；
   - 在稳态帧调用 `scene.traverse(...)`（必须依赖一次性缓存 `WeakMap` / `userData` 记录）。

### 3.2 Retina 与超高分屏像素上限铁律

1. **永远尊重 `RenderBudget.pixelBudget`**：
   - [`src/engine/RenderBudget.js`](../src/engine/RenderBudget.js) 定义三档硬性内部像素上限：
     * `LOW`：`maxDpr = 0.85`，`pixelBudget = 1,100,000`；
     * `STANDARD`（默认启动档）：`maxDpr = 1.0`，`pixelBudget = 2,073,600`（1920×1080 像素上限，1440×900 Retina 精确运行在 DPR `1.0`）；
     * `HIGH`：`maxDpr = 1.5`，`pixelBudget = 3,686,400`（2560×1440 像素上限）。
   - `resolveEffectiveDpr` 通过 `Math.sqrt(pixelBudget / (w * h))` 向下截断到 4 位小数，**严禁再引入 `Math.max(floorDpr, budgetMaxDpr)` 或 `minDpr` 反向顶破 5K/6K 屏幕的 `pixelBudget`**（Astra 已修复 6016×3384 DPR 2 屏下旧 `minDpr = 0.5` 导致飙升至 509 万像素的回归，现严格压回 `2,070,601` 像素且保持 CSS 分辨率不变以维持 UI 文字原生 Retina 清晰度）。
2. **禁止绕过 `RenderBudget` 设 DPR**：
   - 任何引擎或后处理代码**严禁直接调用 `renderer.setPixelRatio(window.devicePixelRatio)` 或 `globalThis.devicePixelRatio`**；必须从 `computeViewportBudget()` / `renderBudget` 读取 `effectiveDpr`。
3. **保护微纹理淡出与雾距预算**：
   - `VoxelMesherAndShaders.js` 已将近/中/远三层程序微纹理淡出终点从 `84 / 122 / 205 m` 收紧至 **`44 / 72 / 125 m`**，并在 `mvxMidFade < 0.01` 时短路跳过 `mvxTriplanarNoise2`，近雾起点后移至 **`32 m`**。禁止无性能证据地盲目拉远微纹理采样距离。

### 3.3 实体 LOD 滞回、小件停投影与 `ResourceScope` 100% 释放铁律

1. **实体 LOD 滞回防抖**：
   - [`src/engine/PerformanceAndCullingOptimizer3D.js`](../src/engine/PerformanceAndCullingOptimizer3D.js) 的 `DistanceTieredEntityScheduler3D` 在 Tier 切出时保留滞回带（`Tier 0` 切出 `+1.25 m`，`Tier 1` 切出 `+2.0 m`），避免临界距离上的实体每帧在 60Hz / 20Hz / 6Hz 与阴影开关间抖动。新增距离分级必须同样带滞回。
2. **远距小物件提前禁投影**：
   - 场景摆放物（`setPiece`）按包围球半径分级关闭 `castShadow`：当 `radius < 2 m` 时，阴影投射上限收紧为 `Math.min(spShadowDist, 14 + 9 * radius)`（带 `+1.5 m` 滞回），确保路桩、桌椅、木桶在中远景先于大型建筑停止投影，近处再平滑恢复，保护 `maxShadowCalls`（标准档 `<= 60`）不被小物件挤爆。
   - 建筑资产按街区/空间簇合批，保留独立门扇、可交互家具和可遮挡屋顶；**严禁整城合并为单一巨型 Mesh 导致视锥与簇剔除失效**。
3. **`ResourceScope` 100% 生命周期释放**：
   - 一切会话级、界面级、预览级资源——包括 `BufferGeometry`、`Material`、`Texture`、动态着色器注册（`registerAnimatedShaderMaterial` 监听 `dispose` 自动解绑）、独立 WebGLRenderer（如 `CreatorTurntable`）、DOM 节点、事件监听器和定时器——必须纳入 [`src/core/ResourceScope.js`](../src/core/ResourceScope.js) 或具备幂等 `dispose()` 清理逻辑，确保切界、换角、关窗后 GPU 资源句柄与监听器净增长严格为 **`0`**。

---

## 四、新 UI / 新渲染代码 PR 自检清单（10 条硬检查）

所有未来 subagent 在提交或交付任何涉及 `src/ui/**` 或 `src/engine/**` 的改动前，必须逐条核对以下 10 项：

1. **色彩令牌与对比度**：所有颜色是否全部引用 [`src/ui/design/tokens.css`](../src/ui/design/tokens.css) 真实声明变量？导航（深海青）、正文阅读（暖纸）、焦点操作（朱红）、高光主按钮（浅杏）四层语义是否清晰不串层，且所有文字对比度 `>= 4.5:1`？
2. **单一静态样式入口**：是否 0 处业务 JS `createElement('style')` / `<style>` 注入？是否 0 处未授权 `!important`？`src/ui/SvgIconsAndTheme.css` 体积是否维持在 `<= 32 KB`（推荐 `<= 24 KB`）？
3. **零模糊滤镜**：改动涉及的全部 `.css` 与 `.js` 是否做到 0 处 `backdrop-filter`、0 处 CSS `blur()`？
4. **关闭钮与文案洁癖**：所有弹窗关闭钮是否统一采用纯图标 `×`（`crpg-close-medallion` + `aria-label="关闭"`）且 0 处 `[Esc]` 废字？是否 0 Unicode Emoji、0 空格中点（中点 `·` 前后禁留空格）、0 `undefined`/`NaN`？
5. **亲历叙事与零隐私泄漏**：手札/图鉴类界面是否做到 0 处 `已点亮` / `未点亮` / `图鉴进度` / 空计数格 / 未捕获占位卡？是否 0 处 `hiddenFortune` 键名或浮点值泄漏、0 处原始好感数字泄漏，且切换角色正确清理旧状态？
6. **HUD 预算与双位面识别**：探索态 HUD 遮挡是否 `<= 14%`、战斗态 `<= 22%`、岛屿重叠 `=== 0`、中心 50% 观察区遮挡 `=== 0`？共享核心区与个人野外是否通过色彩、图标、文案三重明确区分？
7. **阴影纹素对齐与脏标记**：是否保留光空间三轴纹素量化、`DirtyShadowTracker` 与 `_commitSunShadow()` 原子提交？是否绝不在 `dirty` 档位强开 `shadowMap.autoUpdate = true` 或越权在 `updateShadowFrustumTracking` 中提前调用 `shadow.updateMatrices`？
8. **暖光池与烘焙 AO 保护**：新增暖光源是否通过体素发光面接入 `WarmLightPool` 4 槽（0 新增 `THREE.PointLight`、0 `customProgramCacheKey` 变更、0 Shader 重编译）？是否未通过拉高环境光或 `uAmbientShadowFloor` 破坏 `VoxelCraftKernel` 26 邻域烘焙 AO？
9. **热循环零 GC 与像素预算**：`update` / `render` / `tick` 中是否无逐帧 `new THREE.Vector3/Matrix4/Color`、无 `JSON.stringify`、无未消费快照（热路径已传 `snapshot = false`）？是否绝未绕过 `RenderBudget.pixelBudget` 直写 `setPixelRatio(window.devicePixelRatio)`？
10. **生命周期清理与自动化门禁全绿**：LOD 滞回、小件提前停投影与 `ResourceScope` / `dispose()` 释放是否完好，且在交付前完整跑通以下命令并全部通过？

```sh
npm run eng:astra-standards
node scripts/engineering/check-astra-standards.mjs --strict
node --test tests/wp/L11-01/*.test.js
node --test tests/wp/ASTRA-REBUILD/*.test.js
npm run build
```
