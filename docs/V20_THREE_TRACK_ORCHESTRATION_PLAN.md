# 《烬冠之门》V20 整体实现三轨并行施工与零冲突分工总纲

- **基线版本**: `HEAD = 556b832`（Wave 0–5 全量 54/54 WPs + 四面立面升级已合入 `main`）
- **参考蓝图**: `docs/ASTRA_V20_FINAL_ALIGNED_BLUEPRINT.md`、`docs/ASTRA_CONTROLS_AND_COMBAT_PARADIGM_REVIEW.md`、`docs/AI_SLOP_COPY_AND_IP_AUDIT_REPORT.md`
- **产品核心定位**:
  - **「部分确定性骨架 + 大部分随机生成（地图 / 城镇 / NPC / 任务 / 奇遇 / 生态）」的异世界大世界 RPG**，靠海量高辨识度素材大幅降低重开档既视感；
  - 以 **D&D 5.1 SRD (CC-BY-4.0)** 奇幻规则与种族职业为底座，吸收**日系异世界动漫的世界设计理念**（百层深井攻略与安全区、领地建城与多族共生、强敌压迫感、公会/副职业/真实经济与料理、周期灾潮，**严禁照搬原作人物/专有建筑与地名**），融合 **FF（晶石/大招/战争氛围）+ 魔兽（多地貌大世界/主城声望/专业生活/世界事件）+ 怪猎（生态追踪/部位破坏/魔物素材锻造专属外观/营地猫饭）**；
  - **深度回合战术冒险与完整异世界慢生活双线平权并重**，不做单点 Demo，走整体模块化完整实现；
  - **机制与素材优先 + 轻量 `i18n` 与词表层先行**：全仓接入 `src/i18n/`（`t(key, params)` + `resolveTerm(id)`），先完成第一版去 AI 味与高危 IP 清洗，同时为后续随时批量改名与中/英/日多语言预留零返工基础设施。

---

## 一、命名与版权务实红线（配合 `src/i18n/` 随时可改）

1. **合法保留（附标准 CC-BY-4.0 署名文件 `LICENSE_SRD51_CC_BY_4.md`）**：
   - D&D 5.1 SRD (CC-BY-4.0) 与公有奇幻/民俗词：人类、精灵、矮人、半身人、半兽人、提夫林、龙裔、侏儒、德鲁伊、游荡者、圣武士、**卓尔（Drow）**、**灰矮人（Duergar）**、地精、狗头人、兽人、宝箱怪、枭熊等，均可合法保留，并全部挂入 `src/i18n/lexicon.js` 词表（用户未来想改成原创族名时改一行 JSON 即可全局替换）。
2. **第一版必须强制清洗（高危专属 IP + 研发破壁黑话）**：
   - **高危 D&D 非 SRD 专属 IP**：`Sword Coast / 剑湾`、`Baldur's Gate / BG3 / 博德之门`、`Githyanki / 吉斯洋基`、`Tu'narath / 图纳拉斯`、`Mind Flayer / 夺心魔 / Elder Brain`、`Beholder / 眼魔`、`Menzoberranzan / 魔索布莱城`、`Van Richten / 范里希腾`、`Cormyr`、`Asmodeus / Zariel / Avernus`、`Agathys / Hadar`；
   - **日漫/游戏版权专名与人物克隆**：`Aincrad / 艾恩葛朗特`、SAO 原作层主（伊尔方格/闪耀魔眼/骸骨猎杀者）与人物/剑技（亚丝娜/水平四方斩/星爆十六连击）、`Dungeon Meshi / 迷宫饭` 直呼与四人团克隆（莱奥/森西/玛露/奇尔）、`Log Horizon / 记录的地平线 / 喵太班长 / 新月同盟`、`Chocobo / 陆行鸟`、`Metal King Slime / 金属史莱姆王`、`魔王军第七干部`；
   - **托尔金商标英文拼写**：英文/代码中避免 `Mithril` 拼写（中文可先统一映射到 `lexicon` 词条，如默认“青纹银”或“星银”，后续随时可改）；
   - **研发黑话与 AI 套娃名**：清除标题页 `V20 契约架构`、`uSnowAccumulation`、蛇形怪物/技能 ID 裸奔、`欠发达泥路边村`、`微体素佳肴`、`地域多态`、20+ 字蓝图式定语套娃名与 48 字剧透选项。

---

## 二、三轨零冲突所有权矩阵（Track A / Track B / Track C）

| 轨道 | 分支 / 执行端 | 独占写目录（严格禁止越界） | 只读共享依赖 |
|---|---|---|---|
| **Track A（本地核心与集成）** | `track/local-runtime` & `main`（本地多 Neon Subagent） | `src/i18n/**`, `src/main.js`, `src/input/**`, `src/controllers/**`, `src/engine/**`, `src/physics/**`, `src/world/HeroicMiniatureSculptor3D.js`, `src/systems/WardrobeFashionAndDyeSystem3D.js`, `scripts/engineering/**`, `LICENSE_SRD51_CC_BY_4.md`, `tests/wp/W6-A*`, `tests/wp/W7-A*`, `tests/wp/I6..I9/**` | `src/contracts/**` |
| **Track B（核心玩法与机制大军 + 截图验收）** | `track/web-systems-refactor`（Gemini Web Session 1，10 路并行 Carbon Subagent） | `src/worldgen/**`, `src/life/**`, `src/adventure/**`, `src/rules/**`, `src/domain/**`, `src/app/Campaign*.js`, `src/dungeons/**`, `src/quests/**`, `src/narrative/**`, `src/data/**`, `src/ui/**`, `src/systems/**`（**严格排除** `src/systems/WardrobeFashionAndDyeSystem3D.js`）, `tests/wp/W6-B*`, `tests/wp/W8-B*` | `src/contracts/**`, `src/i18n/**` |
| **Track C（无限素材与随机池工厂）** | `track/web-asset-factory`（Gemini Web Session 2，10 路并行 Carbon Subagent） | `src/content/packs/**`, `tests/packs/**`, `docs/engineering/packs/**` | `src/contracts/**`, `src/i18n/**` |

> **关键集成纪律**：Track A 先在 `main` 落地极轻量的 `src/i18n/` 骨架与门禁 `scripts/engineering/check-copy-and-ip.mjs` 并推送，随后 **Track A / Track B / Track C 三条轨道 100% 并行推进、零文件冲突**；每完成一轮由本地 Track A 验签、合入 `main` 并执行串行集成（`I6` / `I7` / `I8` / `I9`），由 Session 1 执行云端无头 Chromium 实机截图验收。

---

## 三、分波次三轨同步排期（Wave 6 → Wave 9）

### Wave 6（立刻启动）：i18n 地基、PC 五态键鼠、6 项战斗 P0、属地出生与高危清洗
- **Track A（本地并行 Subagent）**：
  - `W6-A1`：落地 `src/i18n/`（`I18nService.js`, `lexicon.js`, `locales/zh-CN/`, `locales/en-US/`）+ `LICENSE_SRD51_CC_BY_4.md`；
  - `W6-A2`：落地 `scripts/engineering/check-copy-and-ip.mjs`（扫描高危 IP、研发黑话、Shader/蛇形 ID 裸奔、超长套娃名）；
  - `W6-A3`：PC 五态键鼠与手柄收口（`src/input/KeyBindingMap.js` + `InputRouter.js` + `src/controllers/PlayerMovementController.js` + `CameraOrbitController.js`：`Space` 专注计划暂停、`Enter` 结束回合、`C` 潜行/`K` 角色、`F` 统一上下文焦点、`Q/E` + 右键拖动转镜头、中键平移）；
  - `W6-A4`：P0 首屏与交互提示第一版去 AI 味与 `i18n` 接入，以及串行集成 `I6`。
- **Track B（Session 1 · Round B5 · 10 路 Carbon Subagent）**：
  - `W6-B1`：修复 `P0-1` 敌方行动双重回合推进（统一单写者回合推进与 1,000 组先攻回放测试）；
  - `W6-B2`：建立 `CombatActionRegistry`（213 项动作规范化分类）+ `CombatTargetResolver`（修复 `P0-2` 跳跃/治疗目标解析失败）；
  - `W6-B3`：建立 `ReactionResolver`（修复 `P0-3` 反应两套字段解释与资源单次扣除）；
  - `W6-B4`：建立 `EncounterCoordinator`（修复 `P0-4` 开战/射程/行动宣告先手顺序，点敌人不再误开战）；
  - `W6-B5`：建立 `TacticalPathPreview`（修复 `P0-5` 战斗路径预览与裁决一致）+ `CombatPresentationDirector`（修复 `P0-6` 战斗事件流与打击感反馈）；
  - `W6-B6`：建立 `src/worldgen/birth/`（17 种族 × 8 出身真实属地出生映射 + 自由随机开局）+ 改造 `CampaignDraft.js` / `CampaignFactory.js`（彻底废除水车峡谷硬编码默认出生）；
  - `W6-B7`：P0 创角 / HUD / 地图 / 铁匠铺 / 公会文案第一版去 AI 味并接入 `src/i18n/`；
  - `W6-B8`：清洗 A 类高危非 SRD 专名（剑湾/博德/吉斯洋基/眼魔/夺心魔/九层地狱等，保留 CC-BY-4.0 SRD 种族与卓尔等并挂接 `lexicon`）；
  - `W6-B9`：重构 SAO 3 层主为原创生态 Boss（钟背猪 / 玻璃鳐 / 搬山蟹）与深井（Deepwell）命名；
  - `W6-B10`：拆散迷宫饭四人团为 4 位独立原创居民（奥托/芙兰/露妲/佩恩）+ 清洗记录的地平线/陆行鸟/金属史莱姆王玩家可见直呼名，保留旧存档只读兼容映射。
- **Track C（Session 2 · Round C6 · 10 路 Carbon Subagent）**：
  - 承接 C5 完成后立即开工 10 组 `pack_c6_*` 高重玩多样性素材包（属地村镇、公会领地设施、路线 C 先行衣橱与 `hybridRenderHints`、怪猎生态魔物与部位素材/专属装备、慢生活庄园、猫饭大锅料理、坐骑蓬车、多层深井主题房间、随机奇遇模板），每项均带 `i18nKey`、2–6 字自然中文短名、零高危 IP 名。

### Wave 7（Track A 主导渲染 + Session 2 C7 素材同步）：混合渲染路线 C 视觉跃迁
- **Track A（本地）**：分域升级 `validateNoSmoothPrimitives`（硬建筑/地形严守微体素，水/雾/大气/柔性布料/表情/VFX 域按白名单放行）→ 17 种族独立面部表情层 → 披风/裙摆/发束受控约束柔性物理 + 140 件旧服装软硬分区 → 连续水体 Flow Map/近岸折射/瀑布 → 分级高度雾、气候与法术 VFX → `I7`。
- **Track C（Session 2 · Round C7）**：17 种族表情贴图/参数包、可拆分柔性披风/裙摆/发束素材、140 件服装软硬分区元数据、水/瀑布/气候纹理与动物耳尾鬃毛变体。
- **Session 1 实机验收**：17 种族 × 140 时装兼容抽检 + 四国/山谷/海岸/室内多时辰云端实机截图对比。

### Wave 8（Track B 主导双线核心玩法 + Session 2 C8 扩容 + Track A `I8` 集成）：高随机完整大世界与双线第二人生
- **Track B（Session 1 · Round B6 & B7）**：
  - **Round B6（高随机世界 + 完整独立生活系统）**：独立随机流（地形/聚落/NPC/经济/生态/任务）+ 先人后事居民家庭生成器 + 多解因果程序化任务引擎 + 四季农牧育种、风味料理与常客酒馆、行商长约与手工业、**买地建房与招募居民发展城镇的领地系统** + 独立生活成长曲线；
  - **Round B7（怪猎生态 + FF 晶石 + 魔兽战争/灾潮 + 百层深井）**：大型魔物栖息/追踪/回合制部位破坏与专属外观锻造、晶石技能改造与职业大招、原创百层深井生成与地下安全区、四国战争与周期灾潮（严格保护慢生活不被强迫打 Boss）。
- **Track C（Session 2 · Round C8）**：大规模低重复内容池（建筑/生活陈设/农作物/鱼类/料理/大型魔物家族/多解任务因果模板/家庭与奇遇模板）。
- **Track A（本地）**：`I8` 全域集成与存档/联机同步。

### Wave 9（三轨联合收官）：重玩性量化验收、i18n 终审与发行门禁
- 多 Seed 重开档差异度量化检测、365 游戏日经济模拟、生活线独立 20–40h 通关链路验收、P2 书籍与内部带 IP 文件名过渡清理、全量 `I9` 发行门禁与 Session 1 最终视觉验收。

---

## 四、最新阶段演进（2026-12-15）：Voxel V3 全量重构与 3D 混合对照双轨现状

在 Wave 6–9 三轨合入并完成百包 `v2_sculpted` 精雕之后，项目当前进入**双轨并行推进与路线验证期**：

1. **主线推进 — Track C（Gemini Web Session 2，`dfb4d6851cbc3290`）执行 Voxel V3 全量重构（Wave 01 → Wave 16）**：
   - 基线提交：`main = a707c53`（GPT 6.3 Astra 已交付 `src/core/VoxelV3*.js` 五大纯 JS 内核、11 件全类别金标示范件、8 份按类别沉淀的 Skill `docs/voxel_v3_skills/`、强准入脚本 `scripts/engineering/check-voxel-v3-admission.mjs`、以及 16 轮 × 10 Carbon = 160 个无冲突小批量任务表 `docs/voxel_v3_waves/wave_schedule.json`）。
   - 执行铁律：每 Carbon 每轮最多改造 1 个 pack、不超过 25 条资产，严禁复制第一件套壳整个包，所有资产必须实跑 `--strict-v3` 准入门禁与 `eng:packs` 后按轮合并推送。
   - 实时进度追踪见 `docs/voxel_v3/SESSION2_WAVE_TRACKER.md`。
2. **本地 Track A 协调与自动化守望**：
   - 定时巡检 Session 2 运行状态与远端分支（`origin/main` / `origin/track/web-asset-factory`），每当新 Wave 交付即本地拉取复核全套门禁（`eng:v3-admission` + `eng:packs` + `eng:contracts` + `eng:copy-ip` + `eng:astra-standards` + `voxel-v3.test.js`）、合入 `main` 并重新部署 GitHub Pages 静态展馆。
3. **隔离试制线 — 非体素 3D 混合管线（`pilot_3d/**` 与 `public/pilot-3d/**`）**：
   - 已完成 7 款代码生成 3D（建筑/服装/人物/生物）+ 3 款本地 M5 Pro MLX 免费图生 3D（冰脊龙/荒原巨狼/主角）共 10 款同台对比（`3d-pilot-viewer.html`），详述见 `docs/ASTRA_3D_PIVOT_ANALYSIS_AND_STACK.md` 第八节。
   - 在用户完成两套在线画廊实机对比并拍板之前，严格保持隔离，不侵入 `src/contracts/**` 与微体素主线。
