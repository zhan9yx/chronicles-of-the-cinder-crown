# 后续 Astra (`01a277a9`) 复用评审与系统演进 TODO 清单

> 更新时间：2026-12-15 20:05
> 关联保留会话：`01a277a9-6c87-7961-977f-9a0d05663f25`（全程严守 `model_auto_compact_token_limit=230000`，每次大里程碑结束立即原生 Compact，已完成第 5 次压缩 `01a27991-dc3e-7ff3-8a07-b71648eed2bc`）
> **当前进度**：
> - **TODO 1 + TODO 2（✅ 已完成并升级至 v3.2 模块化世界观渐进加载 + 自由多分支纯故事 Stage A + 零分号规范）**；
> - **TODO 2.5（✅ 已于 Astra Turn 5 交付并通过 50/50 测试）**：两段式“先写纯故事再结构化”流水线 + 任务专属素材需求单队列（`QUEST_CUSTOM_ASSET_REQUESTS.json`）+ 8 种发现模式 / 6 态任务日志 / `[J]` 界面与防剧透追踪 HUD；
> - **TODO 3 · Part 3A（✅ 已于 Astra Turn 4 交付并通过 39/39 测试）**：巨构、机械/布料/玻璃/水体、关节交互家具、物种运动 DNA 与桌面 60 FPS LOD 预算（自由港顶点 `-85.8%`，批次 `-61.4%`）；
> - **TODO 3 · Part 3B（✅ 已于 Astra Turn 6B 交付并通过 28/28 回归 + 全库 2,661/2,661 校准）**：100 包粒度分流（150 件禁放项拦截 + 2,511 实物）、13 张 WebGL2 实机图视觉校准、31 动作 / 10 攻击 / 4 段折翼 / 连续放样生物引擎（含 16.03m 座头鲸 + 5.825m 赤鳞飞龙金标示范）、校准版 0-Token 扫描器（必修从 1,896 压降至 868 `-54.2%`，新增 7 类视觉盲区探针命中 168 件），并冻结 Session 2 收官唯一派工表 [SESSION2_FINAL_POLISH_DISPATCH.md](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md)（13 波 × 10 席 = 1,000 件，W03/06/09/12/13 累计交包）；
> - **正在/待启动**：**Session 2 13 波最终精修与 V3.2 统一派工（W01–W03 首段立即发射 + 15 分钟守望）**，以及 **Session 3 Stage A 自由多分支长中短故事试点（待用户确认开跑）**。

---

## TODO 1：Session 3 Round Q1 文风复盘、全套真实语料校准与 Skill 重构（高优阻断：未过关前暂不开 Round Q2）
- **状态**：Round Q1（`pack02`..`pack11`，39 条剧情）已合入并由用户抽检；**用户明确指出当前文风与命名不合格**，必须先由 Neon subagent 补充收集穿越日漫轻小说文本 + 真实 RPG 任务剧情与命名语料（`docs/narrative_reference/03`–`05`），再整包交给 Astra (`01a277a9`) 彻底重构规范、校验器与写作示范。
- **用户逐条原话批评与根因**：
  1. **过于幼稚、像童话**：例如《箱子比我先跑了》里的“林子里的灰喜鹊刚抢走了它的黄铜锁匙，小家伙觉得自己没扣好衣裳，羞得直往石头缝钻呢”——拟人化低龄绘本腔严重，失去成人向奇幻 RPG 与日漫穿越轻小说的真实冒险质感与分量。
  2. **强行搞笑、莫名其妙**：例如《烧瓶里的药水变方了》里的“隔壁酒馆突然爆出一声齐吼干杯，琥珀方冻直接弹进了我嘴里——薄荷柑橘味，打了个嗝后连暗处木纹都看得清清楚楚”——卡通闹剧式失手旁路出戏，破坏世界观沉浸感。
  3. **任务标题莫名其妙**：例如《滴水兽朝里看》《两枚家徽一辆车》《烧瓶里的药水变方了》《雾钟慢半拍》《退潮前别拔塞》《空泊位系着缆》——为避开“XX的YY”偏正短语而矫枉过正，集体滑向怪诞脑筋急转弯/故弄玄虚的怪标题（根源也包括 v2.2 Skill 示例里自带的《面粉长腿了》《锅里下雪了》《池塘搬家》带偏了 Session 3）。
  4. **引擎硬限制导致对白写满**：`src/domain/quests/seed/QuestVoice.js` 强限 `spokenLineZh >= 50` 字，导致 NPC 无法像 BG3 / 巫师3 / 芙莉莲 / 刀剑神域那样说短促有力、留白克制的 10–40 字对白。
- **补充语料底座（全部收集完成并已交付 Astra Turn 3）**：
  - `docs/narrative_reference/03_isekai_lightnovel_corpus.md`：穿越日漫/轻小说（刀剑神域、转生史莱姆、Overlord、记录的地平线、盾之勇者、香格里拉·边境、无职转生、格林姆迦尔、芙莉莲、迷宫饭）66 条真实标题与 18 段实录对白；
  - `docs/narrative_reference/04_real_rpg_quest_transcripts.md`：BG3 / 巫师3 / 魔兽世界 / FF14 / 上古卷轴5 / 天国：拯救 / 怪物猎人 140 条真实官中任务标题与 18 段短句对白原稿；
  - `docs/narrative_reference/05_round_q1_tone_postmortem.md`：Round Q1 全 43 条任务的逐条标题与文风病理诊断 + 7 条源码根因定位。
- **状态**：**Astra Turn 3 正在执行中**（已改完 11 个核心引擎/语体/拓扑文件，正在编写 v3.0 金标示范任务、Skill v3.0 与测试）。

---

## TODO 2：支线任务宏观拓扑升级（独立任务 / 多任务串联系列 / 时效性任务）
- **核心问题**：核查现有 `SeedQuestSchema` / `WorldSeedQuestDirector` / `QuestWorldBinder` / `SEED_QUEST_AUTHORING_SKILL.md` 对以下三类任务形态的支持是否完整：
  1. **独立任务（Standalone）**：单篇自洽、可独立触发完结的支线或奇遇。
  2. **多任务连续系列（Multi-Quest Arc / Series）**：不仅限于单条任务内部多阶段，而是由 **多条先后衔接的独立任务（A → B → C）** 组成的长线系列（支持跨数个游戏日冷却/延迟、跨主城与私人荒野演化、基于上一篇具体结局分支开启不同下一篇、香格里拉式连环独特剧情线），明确区别于零散 `afterHook` 彩蛋，具备系列归属、阶段演化与防断链校验。
  3. **时效性任务（Time-Sensitive / Expiring / Windowed）**：支持明确时间窗口与截止期限（例如“下次退潮前 / 3 个游戏日内 / 庆典闭幕前 / 暴雪封路前”），**超时不卡死在任务栏**，而是自动触发自然的“错过/未干预世界后果”（`expiredAftermath` / 替代后续钩子），并有清晰的 HUD/手札紧迫感提示。
- **产出**：由 Astra (`01a277a9`) 设计并实现缺失的引擎与 Schema 字段，同步升级 `SEED_QUEST_AUTHORING_SKILL.md`、批量生产 workflow 与 `npm run eng:quests` 自动门禁（含系列拓扑无环与超时分支可达性检验）。（**当前正在 Astra Turn 3 中落地**）

---

## TODO 2.5：任务专属素材生产链路 + 真实游戏级任务触发、接取与追踪系统（✅ 已于 Astra Turn 5 交付并通过 50/50 测试，附两段式纯故事剧本流水线）
1. **任务专属素材建模链路（打通 Session 3 剧情工厂 ↔ Session 2 素材工厂）**：
   - 不再局限于只能复用通用素材库；为高记忆点奇遇/长线系列任务设计标准化的**专属资产需求单契约**（例如 `customAssetRequests` / `quest_asset_manifest.json`，声明专属场景建筑/遗迹布景、关键任务道具/信物、独特怪物或 NPC 外观的尺寸、类别、风格锚点与挂载位点）。
   - Session 3 写剧情时先复用成熟通用资产，确需专属标志物时开出标准化资产需求单（先以受控占位或校验标识解耦），由 **Session 2（Voxel V3 / 或后续 3D 产线）** 按统一准入规范批量建模并合入对应 pack，实现剧情与专属美术资产的双向闭环。
2. **任务多样化触发方式、进入任务日志规则与追踪体验（Discovery → Journal → Tracking UX）**：
   - **多样化触发入口**：梳理并实装真实 RPG 的多种发现/触发途径——公会悬赏板/酒馆布告（`board_notice`）、酒馆/街巷偷听传闻与 NPC 主动搭话（`rumor_overhear` / `npc_hail`）、场景物件/尸体/残页/兽迹调查触发（`object_inspect`）、野外突发伏击/奇遇/天象事件（`ambush_encounter` / `environmental_event`）、隐藏条件/幸运值触发的独特剧情（`hidden_unique_trigger`）、跨日信使/回信推送长线续章（`courier_followup`）。
   - **进入任务日志与状态分层**：区分**线索/传闻（Lead/Rumor）**、**待接取/可拒绝委托（Offer: Accept/Decline/Defer）**、**进行中（Active）**、**当前置顶追踪（Tracked/Pinned）**、**已完结/已过期归档（Completed/Expired/Failed）**，避免路过就硬塞满屏任务。
   - **追踪任务（Quest Tracking）机制**：支持玩家手动切换主追踪任务（单选/置顶）、右侧紧凑 HUD 追踪条（任务名 + 当前一步简洁目标 + 限时任务倒计时紧迫提示 + 区域/罗盘方向指引，且对悬疑/独特剧情支持“模糊区域指引、不剧透谜底”模式）。

---

## TODO 3：Session 2 全量完工质检 + 资产表达/交互/渲染性能底层架构升级（Astra Turn 3 Compact 后即刻推进）
> 本段包含两部分：**Part 3A（底层资产/材质/交互/生物动作/桌面性能架构与代码，无需等 Wave 16 即可在 Turn 3 Compact 后直接开工）** + **Part 3B（等 Session 2 Waves 14–16 达成 2,661/2,661 后执行 0 Token 全扫 + 7 大类每类 1 件精抽）**。

### Part 3A：超大建筑、动态构件、非体素材质、可交互家具、差异化生物逻辑与桌面级渲染性能（✅ 已于 Astra Turn 4 交付并通过 39/39 测试）
1. **超大建筑规格 & Skill 体系拓宽**：
   - 打破“所有建筑规格相近”的局限，新增**巨构/地标建筑 Skill**（皇宫王座厅、大教堂/圣殿、百层深井主塔、大型公会总部、城门堡垒、跨海石桥/大型船坞等）：采用模块化分翼/分跨拼装（Modular Bays/Wings）、重复柱廊/飞扶壁实例化（`InstancedMesh`）、内外壳分离与流式按需加载，而非塞进单个超重体素网格；并据此盘点拓宽 Skill 品类与缺失素材清单。
2. **动态构件与软体渲染（构建时声明契约 + 运行时统一驱动）**：
   - **机械转动/摆动件**：风车叶片、水车、钟表指针、酒馆挂牌、港务吊机、吊桥等，在资产构造期通过标准化子组/轴心声明（`kineticParts` / pivot sockets），由运行时共享驱动器统一旋转摆动（零逐帧重建几何体）。
   - **软体布料（旗帜、帘子、帐篷遮棚、挂毯、床被）**：独立布料材质通道 + 顶点着色器风场扰动（带钉固权重 vertex wind shader，不靠僵硬静态体素也不做昂贵 CPU 物理布料），按材质合批零额外 DrawCall。
3. **非体素混合材质通道（玻璃窗 + 非体素水体）**：
   - **透明/彩绘窗户**：与墙体不透明体素材质解耦，采用专用玻璃窗材质通道（半透明着色/低 overdraw + 夜间室内暖光自发光窗效 + 窗棂体素框），兼顾阴影与半透明渲染性能。
   - **水体（喷泉、水池、水渠、瀑布、浴池）**：绝不用死板体素堆水；在资产构造期声明 `waterFeatures` 水面/水柱锚点与轮廓，由运行时统一绑定轻量级共享水体 Shader（法线流动、菲涅耳反射、涟漪/水花泡沫、浅深渐变）。
   - **职责边界明确**：资产构造期只声明**几何壳体 + 材质通道标签 + 结构化挂点/关节契约**，运行时由统一可复用引擎系统驱动，绝不在 2,661 个资产文件里各自硬编码 `update()` 逻辑。
4. **家具深度交互逻辑（开抽屉 / 开柜门 / 掀箱盖 / 存物 / 坐躺 / 点炉）**：
   - 构造期声明关节活动子部件（`articulations`：平移抽屉轴与行程、合页柜门/箱盖旋转轴与角度）与容器/交互属性（`storageProfile`、`interactionSockets`）；
   - 运行时由统一交互与容器控制器承接射线拾取、E 键提示、平滑阻尼开关动画、音效钩子与储物格持久化——高度复用但外观与动作轨迹随资产声明各异。
5. **生物动作与行为逻辑（可复用但绝不千篇一律）**：
   - 构建**步态原型库 × 物种参数化运动 DNA（`motionProfile`）× 叠加次级动作与待机微行为**：涵盖两足/四足/羽翼飞禽/蛇形/节肢甲壳/水生游动/悬浮灵体/重型巨兽等原型，结合物种专属步频、脊柱摆动、振翅非对称度、尾羽延迟、呼吸幅度、觅食/警觉/栖息微动作与战斗前摇，做到框架复用而个体鲜活不雷同。
6. **客户端安装后的真实桌面渲染性能架构（Tauri 打包 / Mac & PC 60 FPS 目标）**：
   - 针对自由港 31 栋 LOD0 实测已达 631 万顶点的现况，落地多级 **LOD0/LOD1/LOD2/远景代理**、共享材质桶合批与实例化（`opaque_voxel / cloth_wind / glass_window / water_surface / emissive`）、室内家具按进屋/临近动态水合与卸载、视锥/距离剔除、阴影级联与 Shader 变体预算守卫，以及自动化性能基线验证。
7. **交付物**：完整架构方案 + 扩展 Voxel V3.2 Skill 集 + 真实可复用运行时引擎代码（动态机械/风场布料/玻璃/水体/关节家具交互/参数化生物运动/性能与 LOD 守卫）+ 示范资产端到端验证与单测。

### Part 3B：Session 2 全量完工后的 100 包粒度审计、13 图视觉校准、生物引擎重构与统一 13 波派工（✅ 已于 Astra Turn 6B 交付并完成原生 Compact `01a27991`）
- **实绩汇总**：
  1. **100 包世界放置审计**：[PACK_GRANULARITY_DISPOSITION_AUDIT.md](voxel_v3/PACK_GRANULARITY_DISPOSITION_AUDIT.md) + `WorldAssetPolicy.js` + `PackWorldHydrator.js` 拦截 3 整包（`pack_c1_weather_curtains_volumetric`、`pack_c7_water_cascade_weather_recipes`、`pack_c7_race_facial_expressions`）及 9 混合包共 **150 件**非实物项，其余 **2,511 件**走实物路径。
  2. **13 张真实 WebGL2 实机图校准 + 7 类视觉盲区自动探针**：[SEVEN_CAT_CALIBRATION_AUDIT.md](voxel_v3/SEVEN_CAT_CALIBRATION_AUDIT.md) + 校准版 `npm run eng:v3-scan`，新增底盘圆台（73）、扁平叠饼树冠（2）、穿孔筛网帆（7）、椭圆香肠串珠（21）、尺度异常（5）、两段硬翼（65）、转子净空（2）共 **168 件**真实视觉缺陷自动检出，同时将必修单噪点由 `1,896 → 868`（`-54.2%`），P0 阻断由 `608 → 48`。
  3. **生物骨骼动作引擎与双金标示范**：`CreatureActions.js`（31 动作 / 10 攻击）、`AnatomyLoft.js`、`HumpbackExemplar.js`（16.03m 五段脊柱座头鲸）、`WyvernExemplar.js`（5.825m 展翼四段翼赤鳞飞龙），接入 `asset-viewer.html` 物种专属动作面板，Skills `00 / 04 / 11` 同步升级。
  4. **唯一收官派工单**：[SESSION2_FINAL_POLISH_DISPATCH.md](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md)（13 波 × 10 Carbon = 130 席，1,000 件去重资产含 W01 Carbon-01 `pack_c12_quest_bespoke_props` 两件任务专属资产，W03/W06/W09/W12/W13 累计 ZIP 交接，全程零同波文件锁冲突）。

---

## 并行后台工厂跟踪（15 分钟自动守望）
- **Session 2（素材工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/dfb4d6851cbc3290`（浏览器子代理 `f681978f`）— 首轮 Waves 01–16（**2,661 / 2,661 = 100%**）已全部合入并上线 `gh-pages`（`ded1510`）；即刻拉取 Turn 6B 最新 `origin/main` 启动 **Final Polish W01–W13（首段 W01–W03，满编 10 Carbon/波）**，本地期间严格冻结 `src/content/packs/**` 零冲突。
- **Session 3（剧情工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/32e80153cb90dc06`（浏览器子代理 `512050ff`）— 暂停等待用户点头后，按 `docs/world_bible/` 渐进世界观 + `SEED_QUEST_AUTHORING_SKILL.md` v3.2 开展 **Stage A 自由多分支故事试点（首批 5 包）**。

## Turn 17 后续复核

以 [第三批复审](TURN17_WORLD_REVIEW.md) 和 [Skill 20](voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md) 取代历史轮询与分包安排。接线完成后刷新实建与身份快照，再生成单次完整队列。

- 复核书店、温室、钟楼、关闸和外梯，按实测路径验证功能。对旧件逐批提供 roomKit、双档入口、楼层目标、附着面和主机端口，先解除功能阻断再扩产。
- 补齐 105 个槽位的真实物件、哥布林精英族群的实例工厂、商车四轮运动和三件旧水景 v2。核对各新波的同类问题与移交锁。
- 对全部生物、种族和服饰按 ID 走本地 Hydrogen。补箱怪舌根、菇卫足垫、装备独立件、人体全体型穿戴和动态布边实拍。测低端机、真实房间同屏、长时卸载、热雾实际着色和暂停。
- 由素材集成席按 eager 栈移出包顶层构建。UI 专席在独立写锁下拆分 DiegeticHudController 的展示依赖，记录 uiPreview 前后字节和入口加载轨迹。保持展馆索引、虚拟列表、按需绘制与移动批注回归。

## Wave 4 收官遗留：乌鸦与风灵族群卡注册（2026-12-18）

- `wind_sprite`（`cfam_wind_sprite_base`）已接入 `pack_fauna_creature_families_expansion` 并在 `species.json` 挂上 `asset`。`src/ai/ecology/FamilyCatalog.js` 里还没有它的族群卡，所以包装层暂时把 `creatureFamily` 停放在 `pendingCreatureFamily` 上（见 expansion `index.js` 的 `FAMILY_CARDS_PENDING_ASTRA`），否则 `eng:atoms` 会报 `Unregistered family`。
- `crow`（`cfam_crow_base`，`fam_crow.js`）的 `ContactSolve` 非有限腿部旋转 NaN 缺陷已修复（Option B `eyeSockets` + 全动作 `0 NaN` / `issues: []`），现已接入 `pack_fauna_creature_families_expansion`（`39 -> 40`）并在 `species.json` 挂上 `asset`（`70/70` 物种全覆盖）；与 `wind_sprite` 相同，因 `FamilyCatalog.js` 尚未注册其族群卡，当前停放在 `pendingCreatureFamily`（`FAMILY_CARDS_PENDING_ASTRA`），仅留族群卡注册待 Astra 补齐。
- 请在 `ExpansionFamilies` / `FamilyCatalog` 为 `crow`、`wind_sprite` 补卡（含 `speciesId`、生态与外观表），补完后从 `FAMILY_CARDS_PENDING_ASTRA` 删去对应 id，并把 `tests/turn21-expansion-*.test.js` 的 `PENDING_FAMILY_IDS` 一并清掉。
- `Compound` 瞳形：20 只节肢类生物的 40 个 Option B 眼窝写的是 `pupilShape: 'Compound'`，不在现有 4 种瞳形里，展馆读取器保留眼窝但忽略瞳形。请裁决是否把复眼加为第 5 种瞳形（同步 `PUPIL_SHAPES`、Skill 11 §4.3 与 Godot `facial_channels.gd`）；裁决前素材席不改这些值。
- 18 个人形种族与英雄体（`c2_rc_race_*`、`hero_body_*`）报 `attack_scale_overflow`：攻击前冲量按 `kin.lungeFrac * L` 计算，而直立双足的体长只有约 0.39 m，前冲换算后达体长的 132% 至 230%。这属于核心动作层（`CreatureActions.js` 与 `check-motion-quality` 的归一口径），已列入 Wave 5 Session 0 的 W300 收尾块。
