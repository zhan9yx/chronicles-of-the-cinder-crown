# 06 野怪通用与习性涌现动作词典及族群矩阵调研

> **定位**：本文为 `docs/architecture_research/` 下的客观仓库审计与设计调研文档（面向 *The Seed* 通用世界引擎，与 [04_monster_evolution_and_rank_role_research.md](04_monster_evolution_and_rank_role_research.md)、[05_subclass_system_research.md](05_subclass_system_research.md) 并行提交作为 Turn 21 输入，承接 [01_living_monster_ecology_and_raid_ai.md](01_living_monster_ecology_and_raid_ai.md)）。
> **状态**：**客观事实审计与调研草案（待 Astra 裁决架构与拆分）**。依据 `AGENTS.md` §3 与 `CLAUDE.md` §4，本文**不预设**任何刚性 JSON Schema、数值阈值、函数签名或硬编码核心架构；文中出现的外部作品与行为类别均明确标注为**非预设方案/仅供灵感**，具体数据模型、求解器边界与工单拆解由 Astra 单线程审定。
> **IP 卫生提示**：本文作为内部设计调研提及少量外部作品名称用于机制对照；最终落地的玩家可见文案、标识符与目录命名须保持原创，严禁照搬第三方版权专名（参见 `docs/AI_SLOP_COPY_AND_IP_AUDIT_REPORT.md`）。
> **基线**：`88b5b06`（2026-12-17）。

---

## 1. 背景与用户原话

### 1.1 用户原话留档

1. **早期需求**：「怪物有自己的习性（可能群居、抢夺食物、内战、合作、日伏夜出、性格（影响其行为判断等））……像旷野之息一样，你想到的操作、你都可以去实现」
2. **2026-12-17 14:35**：「然后对于NPC/野怪模型，可以先推进优化。我之前强调过了，野怪这类应该有通用的动作组+符合自身习性的动作组，需要能够支撑起在游戏里的涌现（类似旷野之息那种），这些不知道是下方到素材agent里去设计，还是提前思考设计好列出来了，再交给素材session去推进的。」
3. **2026-12-17 14:53**：「野怪“通用 + 习性涌现动作词典与族群矩阵”：要一并放进 Turn 21。这个是**必须**要推进的，之前的生物可能也要因此返工/检查之前的动作并调整。按照之前的分工标注去推进（astra定框架和拆分，以及复杂的代码；其余给neon subagents本地多代理并行推进；session负责完善/新增素材）」

### 1.2 与 `04_`、`05_` 及 `01_` 的协同边界

| 文档 | 核心负责维度 | 与本文（`06_`）的交界 |
|---|---|---|
| `01_` | 活体生态日程、感知记忆、营地 AI、武器招式矩阵、交涉与 24 人 Raid 架构 | 提供“AI 在做什么决策”的上游意图来源；`06_` 审视这些意图如何落到可见动作 |
| `04_` | 野怪进化/进阶（含命名权钩子）、“级别 × 角色”正交生成轴（含独立 `archer` 与可叠加 `tactician/commander` 副标签）、临时形态切换、9 族新增与 Phase 4 排期 | `04_` 回答“它是谁、什么阶、什么战术角色、能否进化”；`06_` 回答“不同物种、级别、角色与进化/变身过渡如何通过动作被玩家读懂”，避免把角色武器姿态硬塞进物种动作 |
| `05_` | 玩家与居民副职业正交身份层（生产、探索、社交、扮演、稀有称号） | `05_` 涉及追踪、采集、驯养、谈判、生活交互；`06_` 需确保生物的可观察习性（如留痕、警戒、进食、受惊、劳作）能与玩家/居民行为形成可读的双向互动 |
| `06_`（本文） | 生物通用动作组 + 习性/族群涌现动作词典、骨架/驱动能力审计、存量生物影响评估与三层分工张力 | 只聚焦**表现/动作能力层与 AI 意图的衔接**，不替代主机玩法裁决、伤害窗口、掉落或存档权威状态 |

---

## 2. 仓库现状精确审计

本节数据均在基线 `88b5b06` 上通过只读脚本直接扫描源码与 `loadAssetCatalog()`（`scripts/engineering/lib/asset-catalog.mjs`）实测获得。

### 2.1 动作库：`src/core/creature_motion/CreatureActions.js`

- **公共动作表 `actionNames`（第 2-9 行）共 31 个键**，按用途分组如下：

| 分组 | 数量 | 调用键（含现行中文标签） |
|---|---|---|
| 兼容核心 5 槽 | 5 | `idle`（待机）、`walk`（行走）、`run`（奔跑）、`attack`（攻击）、`special`（特技） |
| 接近与撤离 | 2 | `prowl`（潜行）、`backstep`（后撤） |
| 水生 | 4 | `swim`（游动）、`dive`（下潜）、`surface`（浮升）、`bank`（侧滚） |
| 飞行 | 4 | `takeoff`（起飞）、`fly_flap`（振翅）、`fly_glide`（滑翔）、`land`（降落） |
| 接触与冲击攻击 | 7 | `attack_bite`（咬击）、`attack_claw_l`（左爪）、`attack_claw_r`（右爪）、`attack_tail_sweep`（扫尾）、`attack_charge`（冲撞）、`attack_pounce`（扑击）、`attack_stomp`（踏击） |
| 专属攻击 | 3 | `attack_wing_gust`（翼击）、`attack_breath`（吐息）、`attack_breach_slam`（跃水拍击） |
| 受击与生态 | 6 | `hit_flinch`（受击）、`stagger`（踉跄）、`roar`（长啸）、`graze`（低头觅食）、`sleep`（休息）、`death`（倒下） |

- **别名 `actionAliases`（第 10-11 行）共 4 个**：`breath_fire -> attack_breath`、`breach_slam -> attack_breach_slam`、`tail_sweep -> attack_tail_sweep`、`bite -> attack_bite`。`actionKey()`（第 12-15 行）将 `'special'` 展开为句柄的 `special`（如 `graze`、`roar`、`fly`、`swim`、`scuttle`、`pulse`、`roll`）。
- **原型默认集与 ID 正则（第 19-41 行）**：`defaults` 覆盖 7 个生物 rig 原型（`wagon` 在 `actionsFor()` 第 44 行返回 `[]`）。其中 `repertoire(type, id)` 仍保留 3 条 ID 正则启发式（`/whale/`、`/deer|stag|elk|cow|horse|goat|sheep/`、`/wolf|bear|hound|lion|tiger/`），与 `BodyBindings.js` 和 `ReviewedMotionFits.js` 禁止新增 ID 正则推断的原则并存。
- **`actionsFor()`（第 43-51 行）**：若未传入 `declared`，会自动检测 `/^(tail|segment|spine)_/` 追加 `attack_tail_sweep` 并合并 `hit_flinch/stagger/sleep/death`；若 `declared` 中出现任何不在 `actionNames` 内的字符串，直接抛出 `RangeError('Unknown creature action')`。
- **`jawAngle()`（第 58-76 行）**：仅对 `roar`、`attack_breath`、`attack`、`attack_bite`、`attack_breach_slam`、`attack_charge`（65% 幅度）驱动张颌；对其余所有动作（含 `graze`、`sleep`、饮水、交谈）一律返回 `rest`。
- **`ActionPose`（第 79-164 行）**：
  - `sample()`（第 80-97 行）将 `prowl`/`backstep` 回落到底层 `walk`，将 `attack`/`attack_*` 与 10 个 `extended` 键（`dive/surface/bank/roar/hit_flinch/stagger/sleep/death/takeoff/land`）回落到底层 `idle`。
  - `apply()`（第 99-163 行）仅响应以下骨骼角色：`wing`（支持四段折叠 `shoulder/inner/wrist/tip` 与旧 `outer`）、`spine/segment/tail`、`neck/head`、`limb/paw/hoof`、`jaw` 及主躯干 `main`。
  - **`graze` 不在 `ActionPose.apply()` 中**：其低头动作依赖旧 `VoxelV3RigKernel.js:126` 的固定俯仰、或 `MotionVariants.js:90`（仅在启用 `hearing` 时叠加咀嚼）、或 `FittedMotion.js:186`（仅在 `motionFit` 声明了 `muzzle` 锚点时执行 CCD 触达）。
  - `sleep`（第 161 行）与 `death`（第 162 行）仅对 `main` 施加整体俯仰/侧翻与微幅下沉，不折叠四肢、不收拢尾巴或颈部。

### 2.2 运动 DNA：`src/core/creature_motion/CreatureMotionDNA.js`

- **8 个运动原型 `locomotors`（第 8-17 行）**：`biped`、`quadruped`、`avian_winged`（默认 `strideHz: 2.4`）、`serpentine`、`crustacean_arachnid`、`aquatic`、`floating_ethereal`、`colossal_boss`。
- **5 个 rig 原型别名（第 20-21 行）**：`winged_drake -> avian_winged`、`avian -> avian_winged`、`serpentine_aquatic -> aquatic`、`arachnid -> crustacean_arachnid`、`slime_elemental -> floating_ethereal`。
- **7 种待机模式 `idles`（第 22 行）**：`graze`、`preen`、`prowl`、`perch`、`coil`、`guard`、`forage`。在当前目录 338 条带 `motionProfile` 的条目中分布为：`guard` 94、`graze` 75、`prowl` 57、`forage` 48、`coil` 28、`perch` 24、`preen` 12。
- **确定性个体相位 `phaseFor()`（第 38-42 行）**：基于 FNV-1a 哈希生成 `[0, 2π)` 相位，不消耗世界 RNG 流。

### 2.3 驱动、变体、绑定与贴地求解链

- **`CreatureMotionDriver.js`**：
  - `classify()`（第 10-20 行）按 `joint.name.split('_')[0]` 取首段作为角色：`body` 仅认 `body/pelvis/torso/chest/spine`，`limb` 仅认 `leg/arm/claw`，`end` 仅认 `paw/hoof/foot`，另识别 `wing/neck/head/jaw/ear/crest/tail/segment/fin/wheel`。**任何不在此 22 个前缀集合（含 `root`）内的骨骼均不会被驱动层主动驱动**，且在 `JointConstraints.js:16` 静默回退到 `limb` 默认限位。
  - `idlePose()`（第 22-39 行）实现 7 种待机微姿态；第 191 行专门判断 `clip === 'preen'`，但 `preen` **不在** `actionNames` 中。
  - `update()`（第 125 行）在 `distance >= 95` m 时跳过更新，其余距离经 `AssetCadence.js` 的 `animationDue()` 节流。
  - 每次更新为**单 `clip` 全身采样**（第 101-206 行），不存在“上半身持物/交谈/举盾 + 下半身行走/奔跑”的通用分遮罩叠加机制（仅少量特例如 `headLook`、`hearing`、`handAction` 叠加在 `baseClip` 之上）。
  - `setBodyBinding()`（第 74-99 行）已实现 `BodyBindings` 编译结果的接入与复核（`requiredJoints`、`requiredChains`、`alert` 需 `head` + `hearing`、`attack_*` 变体需 `arm_R_upper -> arm_R_lower` 链、`shield` 需 `arm_L` 链）。
- **`MotionVariants.js`**：
  - **6 个视觉变体 `variantNames`（第 3-6 行）**：`alert`（警觉）、`attack_thrust`（突刺）、`attack_sweep`（横扫）、`attack_cleave`（劈砍）、`attack_smash`（重砸）、`attack_cast`（施法）。
  - **4 种听觉习性 `attention`（第 17-22 行）**：`deer`、`hound`、`cat`、`hare`。第 31 行严格要求 `type === 'quadruped' && joints.head && joints.ear_L && joints.ear_R`。人形生物（如哥布林、狗头人、狼人）、鸟类/巨蝠、或双耳未拆骨的四足均不触发。`ReviewedMotionFits.js:48-57` 登记了 24 条旧精确 ID（鹿 4、兔 5、犬 8、猫 7）；独立模块中另有 38 个文件字面声明了 `hearing`。
  - **4 种手持动作 `handClips`（第 7-10 行）与 9 个 `skills` 映射（第 11-16 行）**：仅支持 `sword`、`spear`、`hammer`、`staff`，严格要求 `type === 'biped'` 且具备 `arm_R_upper -> arm_R_lower` 链（第 32-34 行）。`bow_projectile`、各类 `guard_parry`、`spear_charge`、`shield_charge` 均未收入 `skills`。独立模块中仅 4 个文件字面声明了 `handAction`。
  - **宝箱怪特例 `applyCoffer()`（第 136-149 行）**：针对 `c2_mon_treasure_chest_hermit_mimic`（其 `jaw` 实为直接挂在 `torso` 上的舌体）。
- **`BodyBindings.js`（1,927 行）与生产接入现状**：
  - 提供纯数据声明式编译器 `compileBodyBindings(definitions)`，支持按 `entryId/familyId/archetype/match`（`rank/form/specialty/regional/tags`）解析共享/专属动作、`motionFit` 与穿戴挂点，缺骨/重名/非法输入均以 `{ scope, target, reason, detail }` 输出。
  - **当前生产调用为 0**：全 `src/` 仅 `BodyBindings.js`、`FamilyVisuals.js:16,320`、`FamilyRuntime.js:26` 引用 `bodyBindings`，**尚无任何生产定义数组被传入**（默认 `compileBodyBindings([])`）。
  - **驱动表达上限**：`readActionDef()`（第 369-392 行）禁止专属动作覆盖标准 31 键或别名，且要求 `baseClip` 必须是既有 `actionNames` 之一、可选 `variant` 必须是既有 6 个 `variantNames` 之一（其余仅能调整 `timing`、`speedScale`、`headLook`、`params`）。因此 `BodyBindings` 当前**无法**为新习性注册新的程序化姿态求解器。
- **`FittedMotion.js`、`PostureCycle.js`、`ForagePose.js`、`MotionFit.js`、`ReviewedMotionFits.js`**：
  - `MotionFit.js:3-7` 定义 6 个 `preset`：`ungulate`、`canid`、`heavy`、`plantigrade`、`humanoid`、`gel`；无飞行、水生、蛇形、节肢或巨兽预设。
  - **5 个已实现但未收入 `actionNames` 的隐藏键**：`FittedMotion.js:14-16` 已支持 `trot`、`gallop`、`crouch`、`sit`、`lie_down`（其中 `PostureCycle.js` 为 `humanoid` 提供 `crouch/sit/lie_down` 的 `enter/hold/exit` 三段过渡，`sit` 需 `seat` 锚点与外部 `surface`，`lie_down` 需 `back` 锚点与外部 `surface`）。加上 `CreatureMotionDriver.js:191` 的 `preen`，共有 **6 个**驱动层已识别但未列入 `actionNames` 的动作键。
  - `ForagePose.js` 在 `motionFit` 提供 `muzzle` 锚点时执行带足底锁定的 CCD 够食（第 88-154 行）；但若传入 `browseTime`，第 94、104 行写死了 `pelvis/torso/neck_0/neck_1/head` 骨名。
  - `ReviewedMotionFits.js:6-44` 收录 10 条旧精确标定记录与 4 条 `reviewedMotionTraits` 特例。

### 2.4 骨架内核、限位与口腔雕刻

- **`VoxelV3RigKernel.js`（191 行）**：
  - `profiles`（第 11-16 行）含 8 个原型：`quadruped`、`biped`、`winged_drake`、`avian`、`serpentine_aquatic`、`arachnid`、`slime_elemental`、`wagon`。
  - **`limits` vs `jointLimits`（第 23、80 行）**：`rig()` 直接展开 `{ ...profiles[archetype], ...options }` 且不做未知键检查，第 80 行读取 `profile.limits?.[n.name]`。因此若资产误写为 `jointLimits:`，会**被静默忽略**并回退到 `JointConstraints.js` 默认限位。
  - **`solve` 回调签名（第 137 行）**：`profile.solve?.(n, t, clip, params)` 逐骨循环调用，**首参是单个骨骼节点 `n`，不是骨骼映射表**。全仓扫描 195 处 `solve()` 实现，**0 处**存在误把首参当作 map 解构或索引（`joints.head` 等）的疑似缺陷。
  - **`bindMotion` vs `handle.animate`（第 153-160、170-187 行）**：区域克隆经 `bindMotion(group, dna, instanceId)` 借用节点元数据并直接构造 `CreatureMotionDriver`（传入 `dna ?? traits ?? baseDNA ?? {}`）；而原始句柄若 `dna` 为空，仅在播放非核心 5 槽的 `availableActions` 动作时才懒创建 `extra` 驱动实例。
  - **旧翼骨别名（第 99-102 行）**：存在 `wing_L_wrist`/`wing_R_wrist` 时，自动挂载不可枚举别名 `wing_L_outer`/`wing_R_outer`。
- **`JointConstraints.js`（48 行）**：
  - `commitJoint()`（第 31-47 行）强制所有非 `main` 骨骼的 `position` 重置为 `pivotLocal`（防脱臼），对 `rx/ry/rz` 逐轴截断后，若配置了 `bend` 再对 `hypot(rx, ry)` 做锥形等比缩放。
- **`OralSculpt.js`（66 行）**：
  - `upper(x, y, z, v, u, depth)` 与 `lower(x, y, z, v, u, depth)`（第 17-40 行）是传给 `draw.loft(profile, z0, z1, cb)` 的**逐体素着色回调**。部分模块将其误写为独立语句 `mouth.upper(loft)` / `mouth.lower(loft)`，把函数 `loft` 当作 `x` 传入，导致**静默失效**、未雕刻口腔体素。
  - `condyle({ rod })`（第 59-63 行）写死 `radius = baleen ? 13 : 4`、`reach = baleen ? 18 : 5`（体素格单位），未按头宽或格距缩放。全仓 333 个引入 `oralSculpt` 的文件中，151 个调用了 `mouth.condyle(...)`；部分小型生物模块已显式规避（如 `b6_p2_silver_crest_songbird.js:336` 注释“no oversized pink oralSculpt condyle”），但仍有 `b6_p2_wildlife_brook_fish.js`、`b6_p2_wildlife_frog.js`、`b6_p2_tidal_sand_crab.js`（均为 `VOXEL_SIZE = 0.005`）、`b6_p2_pine_red_squirrel.js`、`b6_p2_pond_green_frog.js`（`0.006`）、`b6_p2_meadow_brown_hare.js`（`0.008`）等小型/低格距文件直接调用了 `mouth.condyle(...)`。

### 2.5 接线管线：`src/content/packs/phase2Wire.js`

- **`availableActions` 双重白名单裁切（第 553-558、600-607 行）**：
  - `wireCreatureEntry()` 在包装描述符时（第 554-557 行）以及在 `buildVisual()` 返回句柄后（第 602-606 行），均以 `Object.hasOwn(actionNames, k)` 严格过滤。
  - **实际后果 1**：12 个 `b6_p2_*.js` 独立模块通过包装 `handle.animate` 声明了 6 种自定义动作（`dash` 5 例、`curl` 2 例、`pulse` 2 例、`headbutt` 1 例、`stand` 1 例、`charge` 1 例），另有 `b6_p2_forest_spotted_deer.js:49-50`、`b6_p2_forest_sika_deer.js:48-49` 包装 `rest -> sleep`，**均会被 `phase2Wire.js` 静默剥离**。
  - **实际后果 2**：`VoxelV3RigKernel.js:165-167` 只冻结了数组本身，未冻结 `handle` 对象；当 `mergedActions` 非空时，`phase2Wire.js:602-606` 会把 `VoxelV3RigKernel` 追加的 `variants.clips`（即 `alert`、`attack_thrust`、`attack_sweep`、`attack_cleave`、`attack_smash`、`attack_cast`）一并从 `handle.availableActions` 中过滤掉（`b6_p2_forest_spotted_deer.js:49` 等的 `alert` 即受此影响）。
- **`motionProfile` 与 `motionFit`（第 560-572、592 行）**：
  - `motionProfile` 校验 `archetype` 属于 `locomotors`、对带 `creatureFamily` 的条目禁止跨原型切换，并试跑 `motionDNA()`；若抛错则静默回退到旧 `entry.motionProfile`。
  - `motionFit` 原样透传（第 592 行），不在接线阶段调用 `readMotionFit()`，仅在 `rig().complete()`（`VoxelV3RigKernel.js:95`）时延迟校验。

### 2.6 展馆预览：`StageActionBar.js`、`MotionPreview.js` 与 `assetViewerApp.js`

- `src/dev/showcase/StageActionBar.js`（441 行）是纯 UI/状态机工具栏（`StageActionBarState` + `StageActionBarController`），提供上一项/下一项/暂停/可滚动直达芯片及 `[` / `]` / `Space` 快捷键，本身不持有动作列表。
- `src/dev/assetViewerApp.js:3703-3778` 调用 `previewClips(handle)`（`src/dev/MotionPreview.js:10-33`）：
  1. 先收入 `handle.clips` 前 5 槽（`primary`），按 `handle.special` 与 `handle.variants.attack` 去重；
  2. 非 `avatar` 句柄再追加 `handle.availableActions`（`extra`）；
  3. 按 `handle.motionFit.preset` 动态追加未入库键：`humanoid` 追加 `crouch`（有 `seat` 锚点再加 `sit`，有 `back` 锚点再加 `lie_down`），`ungulate` 追加 `trot`（注：`gallop` 虽在 `labels` 第 5 行与 `FittedMotion.js:14` 中，但 `previewClips()` **未追加**）；
  4. 中文标签查 `labels = { ...actionNames, ...variantNames, fly, scuttle, roll, pulse, trot, gallop, crouch, sit, lie_down }`，**任何未知键均静默显示为 `'特技'`**（第 20 行）。
- `previewTiming()`（`MotionPreview.js:62-72`）仅对 `sit/lie_down/crouch` 提供 4 秒三段循环（配合 `postureGauge()` 临时测量盒），对 `attack_*` 传 `actionElapsed`；对 `roar`、`hit_flinch`、`stagger`、`death`、`takeoff`、`land` 等非 `attack_*` 单次动作返回空对象 `{}`。

### 2.7 生态与 AI 层审计

- **`SpeciesEcology.js`（134 行）**：
  - 定义 **5 个基础原型** `SPECIES`：`goblin_scavenger`（昼行、`int: 8`、`canSignal`、`canParley`）、`mossback_bear`（夜行、`int: 4`）、`skeleton_warden`（无眠、`int: 5`、`fearless`、`eats: false`、`canSignal`）、`lizardfolk_stalker`（晨昏、`int: 10`、`canSignal`、`canParley`）、`mire_slime`（无眠、`int: 2`、`eats: false`、雨/暴风雨覆写为 `gather`）。
  - 包含 8 时段 `phaseSlots`、`watch`、3 档 `weatherOverrides`（`rain/storm/blizzard`）、5 组 `BIOME_MORPHS`（`volcanic/frost/swamp/subterranean/coastal`）、`validateSpecies()` 与 `scheduleAt()`。
  - **共享 `animationMap`（第 12-17 行）将 19 个活动折叠为 7 个动作键**：
    - `idle`（5）：`wake`、`drink`、`chat`、`guard`、`bask`
    - `walk`（6）：`forage`、`patrol`、`return`、`shelter`、`gather`、`drift`
    - `sleep`（2）：`sleep`、`dormant`
    - `prowl`（2）：`hunt`、`hide`
    - `graze`（2）：`scratch`、`graze`
    - `roar`（1）：`alert`
    - `swim`（1）：`wade`
  - `scheduleAt()`（第 132-133 行）若查不到合法 `clip` 或不在 `spec.availableActions` 内，一律静默回退 `'idle'`。
- **`FamilyProfile.js`、`FamilyCatalog.js` 与 3 个族群定义文件**：
  - `FamilyCatalog.js` 编译 **30 个已绑定族群**：`HostileFamilies.js` 7 个营地敌对族、`WildFamilies.js` 13 个野外族、`DomesticFamilies.js` 10 个家养族。
  - 30 族分布：阵营 `hostile` 10 / `neutral` 10 / `friendly` 10；社会形态 `domestic` 10 / `camp` 7 / `solitary` 5 / `herd` 4 / `colony` 3 / `pack` 1；运动原型 `quadruped` 15 / `biped` 7 / `avian_winged` 4 / `crustacean_arachnid` 2 / `aquatic` 1 / `floating_ethereal` 1；昼夜 `diurnal` 12 / `crepuscular` 8 / `nocturnal` 7 / `tireless` 3。
  - `FamilyProfile.js:31` 强制 `social === 'camp'` 才允许 `canParley`、非空 `specialistRoles` 与 `ranks.length > 3`；`FamilyProfile.js:40` 校验日程活动映射到 `spec.availableActions`；`checkFamilyModel()`（第 58-70 行）严格校验模型 `availableActions` 与 `handle.availableActions` 均属于 `actionNames` 且覆盖 `spec.availableActions`。
  - **全 30 族 `animationMap` 合计 86 个独立活动**（其中 56 个出现在 `phaseSlots`/`watch`/`weatherOverrides`，共引用 **52 种锚点类型**，如 `bell/branch/burrow/ceiling/fire/granary/mud/nest/ore/perch/reeds/rock/roost/shallows/sill/slope/soil/spring/stores/trough/vent/web` 等），**全部折叠为 17 个动作键**，**仅 6 个活动拥有同名动作**（`dive`、`graze`、`land`、`sleep`、`swim`、`walk`）。
- **`MoveRepertoire.js`（134 行）**：
  - 12 类武器/天然部位（`unarmed/claw/bite/tail/breath/dagger/sword/axe/spear/bow/staff/shield`）共生成 **22 条 `MOVE_MATRIX` 招式**，仅映射到 **8 个基础 clip**（`attack`、`attack_charge`、`attack_pounce`、`attack_breath`、`special`、`attack_claw_r`、`attack_bite`、`attack_tail_sweep`）。`guard_parry`（空手/剑/盾）折叠为 `special`，`bow_projectile` 与 `staff_projectile` 折叠为通用 `attack`，且从未使用 `attack_claw_l`。
- **`MonsterParley.js`（153 行）**：
  - 支持 5 项交涉选项（`ACCEPT_TOLL_TRUCE`、`BRIBE`、`DEMAND_SURRENDER`、`INTIMIDATE`、`LEAVE`）、`buildGroundedTell()` 的 4 类谎言征兆（`side_route/cover`、`flanking_ally`、`weapon_drawn`、`horn_ready`，如“它举起双手，却频频回望岔路”“手指却始终贴在器物旁”），以及 `truce/surrender/refused/exposed/combat/interrupted/expired/leave` 等结果——但 `MonsterTactics.js:358` 与 `CampDuties.js:213` 在交涉期间**全部输出 `idle`**，无任何举手、停火、偷瞄、抚器、投降或拒谈动作。
- **`CampSimulation.js`、`CampPerception.js`、`CampDuties.js`、`MonsterTactics.js`、`WildPopulation.js`、`AnimalBonds.js`、`ForageRequests.js`**：
  - `CampSimulation.js:695-716`：篝火社交 `chat`（2-4 人，持续 12-26 秒，冷却 45 秒）中，**主讲者第 714 行被强制设为 `m.schedule.clip = 'roar'`**，听众保持 `idle`。
  - `CampSimulation.js:500-506, 1109` 与 `MonsterTactics.js:353`：吹响警报号角 `horn`（持续 1400 ms）映射为 `roar`。
  - `CampSimulation.js:838-907` 与 `MonsterTactics.js:230-290`：营地首领指令 `dispatch`（`roar`/`idle`）、`guard_retreat`（`run/walk/backstep`）、`investigate_sound` / `investigate_track`（`prowl/walk`）、`hold_watch`（`idle`）、`regroup`（`run/walk`）。
  - `MonsterTactics.js:96-228, 538-574`、`CampSimulation.js:1470-1497`、`WildPopulation.js:411-495`、`ForageRequests.js:59-68`：资源争夺与社交决策动词（`contest_food`、`share_food`、`yield_food`、`offer_share`、`dispute`、`warn`、`confront`、`cooperate`、`grab`、`scavenge`、`claim_food`）全部折叠到 `graze/walk/backstep/roar/idle`。
  - `CampPerception.js:33-35, 239-287`：感知状态机（`ROUTINE`、`CURIOUS`（伪装接近）、`INVESTIGATE`、`SEARCH_LKP`、`COMBAT`、`RETURN_CAMP`）与 `sound/horn/track/footprint/spoor/territory/disguise` 刺激，缺乏独立“疑惑/打量/嗅迹/失目标环顾”动作。
  - `CampDuties.js:111, 140-176, 211-261`：`feed`、`scavenge`、`blocked`、`hold`、`parley`、`command` 均输出 `idle`；`follow_sound` / `investigate` 输出 `walk`；`evade` 输出 `run`；`drive_off` / `signal` 输出 `roar`。
  - `WildPopulation.js:547-631`：产出 `scatter`、`veer`、`flush`、`detour`、`protect`、`counter`、`guard_cub`、`track`、`search`、`flank`、`jump`（青蛙映射为 `swim`！）、`burrow`（`idle`）、`molt`（`idle`）、`rebound`（`hit_flinch`）、`adhere`（`graze`）、`ambush`（`prowl`）、`avoid_light`（`fly_flap`）。
  - `AnimalBonds.js:8-13, 62-173`：支持交互 `care`、`soothe`、`startle`、`hurt`、`tame`、`recruit`、`mount`、`dismount`、`stay`、`follow`、`recall`、`work`（`track/guard/haul/carry/unload/plow`）、产周期 `milking/shearing/egg_laying`，以及 `refuse`、`huddle`、`avoid`、`lost`、`ridden`、`approach`、`compete`、`yield`；无任何对应交互过渡或情绪表现动作。
  - `FamilyRuntime.js:98-99`：当前唯一将细粒度 `activity` 透传给外观层的路径，仅限于 `clip === 'idle' && (activity === 'guard' || activity === 'listen')`，用于触发四足 `hearing` 变体 `alert`。

### 2.8 现行 Skill 文档与规范衔接点

- `docs/voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md`（V3.2）：规定体量参照（1.80 m 人像）、`AnatomyLoft` 连续放样、四段翼链、套芯 `loftSocketPlug` 与 `OralSculpt` 口腔硬门槛（`rig.posed` / `rig.distant` / `rig.oral` 6 类异常阻断）。
- `docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md`（V3.2）：列出 8 原型、7 `idle`、31 动作清单、关节默认限位表、`motionFit` 足迹标定及 `hearing`/`handAction` 变体。**两处口径待 Turn 21 同步**：（1）第 127 行强调“原 31 个公共动作仍由主机校验”，同时第 121、130 行涉及 `crouch/sit/lie_down/trot/gallop/alert/attack_*` 变体与未入库键；（2）第 133 行仍要求本地 Hydrogen 审片，而 `AGENTS.md` §1.4（2026-12-17 更新）已改为视觉复审下沉云端识图、本地仅跑确定性门禁。
- `docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md`：规定 30 族首批覆盖表（敌对/野外/家养各 10）、“每族至少两段不同非战斗活动 + 一次环境反应 + 一种失败退路”、`BodyBindings` 声明优先约束与 `FamilyRuntime` 缺口上报；第 79 行明确指出“相同模板的不同名字或播放速度不能算作新动作”。

---

## 3. 动作缺口全景

### 3.1 现有动作分布与折叠严重度

- 现有 31 个 `actionNames` 中，**战斗/攻击占 10 个**（32.3%）、**空水与位移占 10 个**（32.3%）、**兼容核心 5 槽占 5 个**（16.1%）、**受击/失衡/死亡占 3 个**（9.7%），**非受击生态/生活动作仅 3 个**（`roar`、`graze`、`sleep`，占 9.7%）。
- 在全目录 338 条带 `availableActions` 的条目中，31 个键均非零使用（最少 `attack_breach_slam` 13 条，最多 `death` 338 条、`hit_flinch` 337 条；单条目 `availableActions` 数量最小 8、中位数 16、最大 27）。
- 在 30 个已绑定生态族群的 `spec.availableActions` 中，合计仅使用 **25** 个键；**6 个键从未被任何已绑族群声明**：`bank`、`attack_claw_l`、`attack_wing_gust`、`attack_breath`、`attack_stomp`、`attack_breach_slam`。
- 全 30 族 `animationMap` 的 **86 个独立活动 -> 17 个动作键** 折叠明细如下：

| 目标 `clip` | 折叠活动数 | 被折叠的活动（部分活动跨族映射到不同 `clip`） |
|---|---:|---|
| `idle` | 25 | `bask`、`burrow`、`chat`、`drink`、`groom`、`guard`、`guard_food`、`guard_nest`、`hide`、`lay`、`listen`、`lost`、`lurk`、`maintain_bell`、`molt`、`protect`、`refuse`、`rest`、`roost`、`ruminate`、`unload`、`wait`、`wake`、`wallow`、`weave` |
| `walk` | 21 | `approach`、`carry`、`climb`、`compete`、`crowd`、`drift`、`flock`、`follow`、`forage`、`gather`、`haul`、`huddle`、`muster`、`patrol`、`plow`、`return`、`ridden`、`shelter`、`trot`、`walk`、`wander` |
| `prowl` | 9 | `ambush`、`hide`、`hunt`、`listen`、`mouse`、`patrol`、`sniff`、`stalk`、`track` |
| `graze` | 8 | `browse`、`dabble`、`feed`、`graze`、`peck`、`root`、`scratch`、`sift` |
| `run` | 7 | `detour`、`flank`、`recall`、`retreat`、`scatter`、`veer`、`yield` |
| `swim` | 5 | `jump`、`return`、`swim`、`upstream`、`wade` |
| `fly_flap` | 3 | `avoid_light`、`return`、`shelter` |
| `sleep` | 3 | `dormant`、`hang`、`sleep` |
| `roar` | 3 | `alert`、`guard_food`、`warn` |
| `dive` / `attack_charge` / `backstep` / `takeoff` | 各 2 | `dive/shelter`；`charge/counter`；`avoid/yield`；`emerge/flush` |
| `attack_bite` / `land` / `surface` / `fly_glide` | 各 1 | `bite`；`land`；`feed`；`glide` |

### 3.2 AI 已产出但缺乏独立视觉动作的关键失真

| 类别 | 典型 AI 活动/事件（源码位置） | 当前播放 `clip` | 视觉可读性失真 |
|---|---|---|---|
| 营地社交 | 篝火闲聊 `chat`（`CampSimulation.js:714`） | 主讲 `roar`、听众 `idle` | 哥布林围火聊天看起来像在冲同伴咆哮 |
| 预警通讯 | 吹号角 `horn`（`CampSimulation.js:1109`）、`dispatch`（`MonsterTactics.js:234`） | `roar` | 无法区分吹号、指派侦察与普通战吼 |
| 交涉与谎言 | `openParley` / `buildGroundedTell`（`MonsterParley.js:14-36`） | `idle` | 文案描述“举起双手、回望岔路、手指贴器物”，画面完全静止 |
| 生理与饮水 | `drink`、`ruminate`、`groom`、`bask`、`wallow`、`wake` | `idle` | 喝水、反刍、理毛、晒石、泥浴、苏醒全部站桩 |
| 物种特化生态 | `burrow`、`molt`、`weave`、`lay`、`roost`、`hang`、`jump`（蛙） | `idle` / `sleep` / `swim` | 沙蟹钻沙蜕壳站桩、蜘蛛织网站桩、青蛙在陆地跳入水播游泳 |
| 设施维护 | `maintain_bell`、`scavenge`、`unload` | `idle` | 狗头人修警铃、拾荒、驴卸货全无动手或弯腰动作 |
| 争夺与协作 | `contest_food`、`share_food`、`offer_share`、`dispute`、`cooperate`、`guard_cub` | `graze` / `idle` / `walk` / `roar` | 无法一眼区分分享食物、争抢食物与互助合作 |
| 感知与警戒 | `CURIOUS`（伪装）、`SEARCH_LKP`、`listen`、`sniff`、`track` | `idle` / `prowl` / `walk` | 除少数有 `hearing` 四足外，无侧耳、嗅地、打量与失目标环顾 |
| 家养劳作与羁绊 | `care`、`soothe`、`startle`、`refuse`、`plow`、`haul`、`carry`、`ridden`、`huddle` | 无反馈 / `idle` / `walk` | 驴拒走无犟态、绵羊受惊挤团与散步同态、抚摸安抚无回应 |
| 战斗招式 | `bow_projectile`、`guard_parry`、`attack_claw_l` | `attack` / `special` / 未使用 | 弓手无拉弓瞄准、持盾格挡折入 `special` |

### 3.3 缺失的涌现行为类别（外部参考：非预设方案/仅供灵感）

> 以下对比与分类**仅为外部品类观察与设计灵感（非预设方案）**，不构成必须全部实现或采用固定命名/枚举的规范。

#### 3.3.1 外部品类观察对比

| 参考作品（仅供灵感） | 涌现可读性的核心支撑 | 对 *The Seed* 的启发 |
|---|---|---|
| 《塞尔达传说：旷野之息 / 王国之泪》 | 少量高复用通用姿态（围火烤肉/打盹/起舞/指认/吹号）+ 对**环境刺激与异物**的强反应（嗅食物奔向、好奇凑近并踢/捡炸弹、着火拍打跳脚、触电麻痹、被缴械空手冲向武器架或扔石头、避雨躲屋檐、听到口哨/脚步转头调查） | “旷野之息感”并非靠每种怪几百条手 K 动画，而是靠**跨族共享的物理/元素/物件/好奇反应词典** + 少量辨识度极高的物种习性 |
| 《怪物猎人》 | 清晰的三层生态循环：日常节律（喝水、进食、磨牙、刮树、晒太阳、筑巢休眠）+ 跨种交互（领地争夺/驱逐、护食）+ 状态可读性（流口水疲惫喘息、濒死跛行撤退、部位破坏硬直） | 与本仓 8 时段日程、52 种锚点及部位破坏（`brokenParts`）高度契合；可优先补足“状态与生理节律”层 |
| 《龙之信条》 | 群居协同与弱点反应（狼群绕后/扑咬拖拽、哥布林吹号集结/畏火退缩、巨型怪攀附甩脱、施法引导与被打断失衡、受寒/浸湿/燃烧交互） | 强调**群体角色配合与状态打断**的视觉信号，呼应 `04_` 的角色轴与 `tactician/commander` |
| 日系异世界轻小说 / JRPG 营地生态 | 拟人/亚人族群的社会化层次（站岗换班、围火吹牛/分赃/争吵、斥候回报、祭司祈祷/仪式、首领下令、投降与假降、进食争夺或向强者低头、命名/蜕变仪式） | 与 `CampSimulation`、`MonsterParley`、`04_` 进化体系自然衔接；亚人群居营地最需要“社交、交涉与指令”表达 |

#### 3.3.2 缺失涌现行为类别清单（语义级，非预设枚举）

1. **感官调查与线索交互**：嗅闻地面/空气、伏地倾听、抬头扫视、察看脚印/标记、好奇歪头打量陌生伪装或异物、翻找/轻戳/踢打异物、失目标环顾后放松。
2. **生理节律与自我维护**：低头饮水（区分咀嚼与啜饮）、进食/撕咬/咀嚼、反刍、理毛/梳羽、抖水/甩泥、打哈欠/伸懒腰、晒太阳舒展、打滚/泥浴、刮树/磨角/磨爪（领地标记）、苏醒起身、疲惫喘息。
3. **物种特化生态作业**：钻沙/潜土与破土、蜕壳/蜕皮、织网/感振、筑巢/产卵/护卵、倒挂栖息与松爪起飞、栖枝平衡与梳理、陆地跳跃/蛙跃、逆流/涉浅觅食、刨土/拱地、滤食/筛沙、植物/树精扎根与绽放。
4. **营地社交与群体互动**：围火交谈/比划、倾听点头、起哄/欢呼/庆祝、互相打闹/推搡、分食/递物、争食威吓与退让、向强者屈服低头、护幼遮挡与推回、群聚取暖/挤团避险、营地设施维护（敲打/修补警铃、添柴）。
5. **交涉、情绪与谎言征兆**：举手停火/示意休战、摊手/谈判手势、偷瞄侧翼或岔路（对应 `side_route`/`flanking_ally`）、手指贴近武器/号角（对应 `weapon_drawn`/`horn_ready`）、投降跪伏/丢弃武器、虚张声势被识破的退缩、愤怒挑衅/捶胸/亮爪/炸毛、欢喜/受挫情绪。
6. **通讯、预警与战术指挥**：吹响号角、敲响警钟、抬手指向目标/派遣侦察、召回/集结手势、停下/潜伏手势、长嚎/鸣叫链式传讯、示警蹬地/竖尾/展翼膨胀。
7. **物件拾取、搬运与工具操作**：弯腰拾取地面掉落物、从兵器架/储物点取用、拔刀/收刀、扛/抱/叼/衔搬运、投放/卸下、徒手投掷（石块/异物/火把）、持火把照明或引燃、敲击/挖掘/采集。
8. **物理、元素与地形反应**：着火惊慌拍打/打滚、触电麻痹抽搐、冰冻/石化僵直、中毒/不适蜷缩、被击飞/倒地/翻滚/爬起、滑倒/受阻（`blocked`）、抗风低身、强光遮眼/避光退缩、避雨遮头/抖雨、攀爬/跨障、濒死跛行。
9. **拟态、潜伏与伪装**：蜷缩成球防御（已有 2 个刺猬模块尝试自建 `curl`）、静止拟态（树精/石像鬼/拟态螳螂/宝箱怪）与唤醒显形、假死/装睡、伏低潜行/下坠扑击。
10. **角色武器、进化与驯养交互**：
    - 承接 `04_`：拉弓瞄准与松弦、举盾格挡与受击震退、施法引导/咏唱与治疗释放、战旗/指挥光环姿态、结茧/沉睡/仪式进化过渡态、临时形态切换起势。
    - 承接 `AnimalBonds` / `05_`：被抚摸/喂食蹭近、受安抚放松、受惊惊跃、拒走/犟态、驮运/拉车/耕作发力、待命坐卧/召唤奔来、上骑/下骑配合。

---

## 4. 70 族物种卡与现有 337+ 生物模型的存量影响评估

### 4.1 资产目录与源码总账

| 口径 | 精确数量 | 构成说明 |
|---|---:|---|
| 全目录总计（`loadAssetCatalog()`） | 2,697 | 分布于 104 个包 |
| **目录生物条目（4 个生物 `baseClass`）** | **337** | `NaturalFaunaSizeTierArchetypeBase` 120 + `IsekaiMonsterEcologyArchetypeBase` 112 + `TameablePetArchetypeBase` 77 + `ArticulatedCreatureSculptBase` 28 |
| 目录含 `motionProfile` / `availableActions` | 338 | 上述 337 + 1 条 `IsekaiRelicAndGuildArtifactBase` 条目 |
| 目录含 `creatureMeta` | 371 | 上述 337 + 34 条 `RaceAndSubraceBase` |
| 目录含 `motionFit` | 256 | 含独立文件导出与部分包内旧标定；独立文件严格含 `version: 1` 定义为 239 个 |
| 目录含 `creatureFamily` | 34 | 覆盖全部 30 个已绑定生态族群（4 族为双模块：`goblin`、`kobold`、`lizardfolk`、`orc`） |
| **独立非马车生物模块文件** | **354** | `b6_p2_*.js` 212 + `p3f_*.js` 108 + `fam_*.js` 34；`p2f_*.js` 为 **0** 个；**354/354 均已被 `index.js` 导入** |
| `creature: true` 覆写条目 | 320 | 对应 212 `b6_p2_` + 108 `p3f_`；其中 16 个 `b6_p2_` 覆写 `fam_`（`creature_families_core` 3 个、`creature_families_wildlife` 13 个、`creature_families_hostiles` 0 个）；`320 - 16 + 34 = 338` |
| 其余含 `rig()`/`bone()` 文件 | 40 | `mastercraftPart*.js` 37（含 `races_classes` 3 个各 1 处 `biped` `rig()`）+ 辅助文件 2（`admiraltyVoxelMesher.js`、`secretFloorVoxelEngine.js`）+ 独立 `merchantWagon.js` 1（其中仅含 `wagon` 的文件共 6 个） |

- **338 条目录生物按 `motionProfile.archetype` 分布**：`quadruped` 174、`avian_winged` 67、`aquatic` 33、`crustacean_arachnid` 25、`biped` 20、`colossal_boss` 8、`serpentine` 6、`floating_ethereal` 5。

### 4.2 70 族物种卡（`species.json`）分层现状

`src/content/world_registry/20_ecology/species.json` 共 70 条 `kind: 'creature'` 卡片，本身**不存储** `locomotion` 或 `sociality`（这两项仅在 `FamilyCatalog` 的 30 族定义中维护）；共引用 29 种 `habitats`（高频：`grove` 18、`deep_forest` 18、`hills` 15、`ruin` 14、`dungeon` 13、`farmland` 13、`canyon` 12），仅 1 条含 `requires`（`ironmane_timber_boar -> ['wild_boar']`）。

| 状态层级 | 族数 | 说明与清单 |
|---|---:|---|
| 1. 已绑生态 + 已有 `creatureFamily` 模型 | 30 | `goblin`、`skeleton`、`lizardfolk`、`orc`、`kobold`、`zombie`、`ogre`（7 敌对营地）；`wolf`、`bear`、`wild_boar`、`deer`、`hare`、`red_fox`、`sparrow`、`frog`、`brook_fish`、`sand_crab`、`slime`、`cave_spider`、`giant_bat`（13 野外）；`hound`、`cat`、`horse`、`donkey`、`cattle`、`sheep`、`goat`、`pig`、`chicken`、`duck`（10 家养）。其中 22 张卡带 `asset`，8 张（`goblin/skeleton/lizardfolk/slime/kobold/orc/ogre/zombie`）仅通过 `species` 绑定 |
| 2. 有 `asset` 指向有效目录条目，但无生态定义 | 16 | `gargoyle`、`stone_golem`、`warg`、`wyvern`、`venom_snake`、`giant_scorpion`、`mimic`、`mountain_goat`、`hawk`、`owl`、`seagull`、`river_crab`、`honeybee`、`tortoise`、`camel`、`spirit_stag`（全部 `exists = true`） |
| 3. 已排入 Phase 4 计划（`session5_phase4_plan.json`） | 19 | 共 **38 个** `cfam_*_base` / `cfam_*_elite` 模块（`P4F01..10`）：**8 新增族**（`boarfolk`、`dragonkin`、`treant`、`antfolk`、`goatman`、`vampire`、`werewolf`、`dryad`）+ **11 经典族**（`troll`、`ghoul`、`ghost`、`giant_rat`、`griffin`、`harpy`、`man_eating_plant`、`bandit`、`fire_elemental`、`ice_elemental`、`snow_leopard`）。当前无 `asset`、无生态 |
| 4. 既无生态、无 `asset`、也未入 Phase 4 | 5 | `ironmane_timber_boar`、`mistwood_mimic_mantis`、`thunderhoof_beast`（**注**：仓库实际已有 3 个独立 `b6_p2_*` 文件：`b6_p2_ironmane_splitwood_boar.js`、`b6_p2_mistwood_mimic_mantis.js`、`b6_p2_thunderhoof_gallop_beast.js`，仅未在卡上填 `asset`）；**真正缺模型 2 族**：`crow`、`wind_sprite` |

### 4.3 现有 354 个独立生物模块的标准骨骼覆盖率

对 354 个独立非马车模块（含 `fam_*.js`、`b6_p2_*.js`、`p3f_*.js`）展开字面量与模板字符串骨骼名统计：

| 骨骼/链 | 命中文件数 / 总数 | 覆盖率 | 对涌现动作的含义 |
|---|---:|---:|---|
| `head` | 345 / 354 | 97.5% | 绝大多数生物可直接获得看、点头、摇头、打量、低头、仰头、警戒扫视 |
| `jaw` | 345 / 354 | 97.5% | 绝大多数可直接获得咀嚼、饮水、打哈欠、发声、喘息、交谈口型（前提为口腔无 `mouth.upper(loft)` 缺陷） |
| `tail`（含 `tail_*`） | 309 / 354 | 87.3% | 可直接承载情绪/警戒/平衡摆尾（如猫竖尾摆尖、犬摇尾、受惊夹尾） |
| `leg_*_upper` + `_lower` | 298 / 354 | 84.2% | 可直接支撑屈膝、蹲伏、下卧、跛行、蹬地、受击后退等通用姿态 |
| `neck`（含 `neck_*`） | 257 / 354 | 72.6% | 可支撑深低头饮水/觅食/嗅地、伸颈威吓、弯颈梳羽/理毛 |
| `paw` / `hoof` / `foot` 末端骨 | 206 / 354 | 58.2% | 其余 ~148 个为连体小腿或无足水生/胶体，平地/斜地贴地与抬蹄/扒地精度受限 |
| `ear_L` / `ear_R` | 131 / 354（四足 115 / 196） | 37.0%（四足 58.7%） | 四足中约 41.3%（81 个）无独立双耳，无法直接驱动 `hearing` 侧耳 |
| `wing_*` 四段链（`shoulder/inner/wrist/tip`） | 68 / 74（带翼） | 91.9% | 6 个带翼文件非标准四段链，折翼/展翼/栖枝收翼需复核 |
| `arm_R/L_upper` + `_lower` | 32 / 354（`biped` 24 / 28） | `biped` 85.7% | 28 个 `biped` 中 4 个缺臂链，实为飞龙/双足奔禽形态（`b6_p2_blacksteel_taildrake.js`、`b6_p2_starfall_prismdrake.js`、`b6_p2_storm_azurewyvern.js`、`b6_p2_redplume_swift_strider.js`） |
| `spine` / `segment` | 48 / 1 | 13.6% / 0.3% | 仅 1 个独立文件使用 `segment`（多数长体生物改用 `spine_*` 或 `tail_*`） |

- **非标准骨骼角色前缀**：在 350 个成功解析出 `bone()`/`sculptor()` 骨名的独立文件中，**81 个文件（23.1%）**包含不在 22 个标准前缀内的骨名，共 **54 种**角色前缀。高频项：`pelvic`（11 文件）、`dorsal`（8）、`horn`（8）、`core`（5）、`abdomen`（4）、`antenna`（4）、`cephalothorax`（4）、`scythe`（4）、`talon`（4）、`flipper`（3）、`frill`（3）、`pincer`（3）、`saddle`（3）、`shield`（3）、`trunk`（3）、`weapon`（3）、`antler`（2）、`barbel`（2）、`collar`（2）、`elytron`（2）、`eyestalk`（2）、`fist`（2）、`inclusions`（2）、`mantle`（2）、`pectoral`（2）。
  - 在 30 族直接所在的 `src/content/packs/fauna/creature_families_*` 中，仅 **5 个文件**含非标准前缀：`b6_p2_slime_mire_gel.js`（`core`）、`b6_p2_wildlife_deer.js`（`antler`）、`b6_p2_wildlife_frog.js`（`vocal`）、`b6_p2_wildlife_goat.js`（`horn`）、`b6_p2_wildlife_sand_crab.js`（`eyestalk`）。
- **`motionFit` 锚点 ID 碎片化**：`FittedMotion.js:103` 仅消费 `muzzle`，`PostureCycle.js:74` 仅消费 `seat` 与 `back`；但独立文件中出现大量同义锚点名——`muzzle` 147、`snout` 25、`beak_tip` 10、`snout_tip` 7、`nose_tip` 6、`muzzle_tip` 3、`mouth` / `mouth_origin` / `mouth_front` / `spore_mouth` 各 1；`seat` 5 vs `saddle` 7；`back` 1；以及 `tail_tip` 18、`weapon_r` 2、`shield_l` 2 等装饰/末端锚点。

### 4.4 存量生物四级返工/升级分桶

#### 桶 A：零改模、纯靠底层驱动与词典映射即可获得
- 基于 `head`（97.5%）、`jaw`（97.5%）、`tail`（87.3%）、`leg` 链（84.2%）、`neck`（72.6%）、四段 `wing`（91.9%）、`biped` 臂链（24/24 真正人形）的高覆盖率，大部分**通用情绪、警戒扫视、低头饮水/嗅闻/咀嚼、点头/摇头/偷瞄、举手停火、挥手/指派、蹲伏/蜷缩/躺卧、受击硬直/抽搐/颤抖、振翅/收翼、摆尾、疲惫喘息、跛行、拍打/避雨**等涌现动作，均可在 Turn 21 锁定框架后由 `CreatureMotionDriver` / `FittedMotion` 层统一程序化赋予，**无需逐个回云端重雕模型**。

#### 桶 B：轻量脚本/数据修补（不改体素几何，适合本地 Neon 并行）
1. **`jointLimits:` 拼写错误（8 个 `p3f_*.js`，被 `VoxelV3RigKernel.js:80` 静默忽略）**：
   - `src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_fleece_alpaca.js:333`
   - `src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_holstein_dairy_cow.js:300`
   - `src/content/packs/pets/p3f_courtyard_yellow_hound.js:298`
   - `src/content/packs/pets/p3f_orange_tabby_hearth_cat.js:306`
   - `src/content/packs/pets/wow_mounts_caravans_companions/p3f_antlered_stag_mount.js:433`
   - `src/content/packs/pets/wow_mounts_caravans_companions/p3f_ironhorn_battle_ram.js:398`
   - `src/content/packs/pets/wow_mounts_caravans_companions/p3f_sand_runner_lizard.js:320`
   - `src/content/packs/pets/wow_mounts_caravans_companions/p3f_verdant_gel_familiar.js:261`
2. **`strideHz` 落在 `[2.1, 2.4]` 的偏高频步态复核**：
   - 全目录命中 **44 条**；独立模块命中 **44 处**（`b6_p2_*` 24、`p3f_*` 17、`fam_*` 3），按原型为 `quadruped` 24、`serpentine_aquatic` 8、`arachnid` 7、`avian` 4、`biped` 1。
   - 扣除 `avian`（`avian_winged` 默认即为 `2.4`）后为 **40 个非鸟类独立模块**（含 `fam_cat_domestic.js` 2.26、`b6_p2_wildlife_brook_fish.js` 2.4、`b6_p2_wildlife_sand_crab.js` 2.1，以及狼/野猪/鹿/双足奔禽等中大型生物如 `b6_p2_frostfang_tundra_wolf.js` 2.18、`b6_p2_ironmane_splitwood_boar.js` 2.12、`b6_p2_obsidian_bonecrush_hound.js` 2.18、`b6_p2_obsidian_boar.js` 2.15、`b6_p2_emerald_glade_fawn.js` 2.35、`b6_p2_redplume_swift_strider.js` 2.15）。
   - 另 `mastercraftPart*.js` 中有 19 处 + 其余文件 1 处（全仓合计 64 处 / 59 个唯一文件）。
3. **12 个 `b6_p2_*.js` 自定义包装动作与 `phase2Wire.js` 裁切**：
   - `dash`（5）：`b6_p2_stream_red_koi.js`、`b6_p2_blueback_mackerel.js`、`b6_p2_goldwhisker_river_carp.js`、`b6_p2_redspot_brook_trout.js`、`b6_p2_abyss_lantern_shark.js`
   - `curl`（2）：`b6_p2_thicket_hedgehog.js`、`b6_p2_c5_thicket_hedgehog.js`
   - `pulse`（2）：`b6_p2_slime_mire_gel.js`、`b6_p2_gloomglow_medusa.js`
   - `headbutt`（1）：`b6_p2_cliff_mountain_goat.js`
   - `stand`（1）：`b6_p2_mountain_brown_bear.js`（当前包装到 `roar`）
   - `charge`（1）：`b6_p2_plow_water_ox.js`
   - 以及 `b6_p2_forest_spotted_deer.js`、`b6_p2_forest_sika_deer.js` 的 `rest` / `alert` 包装与所有被 `phase2Wire.js:602-606` 剥离的 `variantNames`。
4. **锚点 ID 归一化与缺失 `motionFit`**：将 `snout`/`beak_tip`/`snout_tip`/`nose_tip`/`saddle` 等与统一锚点映射对齐；338 条带 `motionProfile` 的目录条目中 82 条未挂 `motionFit`（`338 - 256`）按生态优先级评估补标定（注：10 条已在 `ReviewedMotionFits.js` 有旧标定）。
5. **非标准骨骼角色映射**：81 个文件中的 54 种非标准前缀（如 `dorsal/pelvic/pectoral` 归鱼鳍、`flipper/paddle` 归鳍肢、`pincer/chela/scythe` 归钳/镰、`antenna/barbel/frill/eyestalk` 归感官附肢、`vocal` 归鸣囊、`trunk` 归象鼻）大多可在驱动/绑定层通过映射吸收，无需改骨名。
6. **`species.json` 3 张卡补填 `asset`**：`ironmane_timber_boar`、`mistwood_mimic_mantis`、`thunderhoof_beast`。

#### 桶 C：定向体素/骨骼修复（少量需局部改模或回云端）
1. **`mouth.upper(loft)` / `mouth.lower(loft)` 误调用（9 个 `p3f_*.js`，上下颌成对存在，静默失效）**：
   - `src/content/packs/cultures/copperanvil_deepforge_railworks/p3f_steam_slag_furnace_golem.js:349,371`
   - `src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_snow_white_longtail_ferret.js:285,302`
   - `src/content/packs/flora/seasonal_crops_orchards_fish/p3f_cavern_glass_shrimp.js:268,284`
   - `src/content/packs/flora/seasonal_crops_orchards_fish/p3f_reedbed_grass_shrimp.js:259,275`
   - `src/content/packs/pets/p3f_calico_mouser_cat.js:298,317`
   - `src/content/packs/pets/p3f_hearth_ginger_cat.js:297,317`
   - `src/content/packs/pets/rare_color_morph_companions/p3f_goldstripe_dune_camel.js:327,346`
   - `src/content/packs/pets/rare_color_morph_companions/p3f_mapleleaf_tail_squirrel.js:279,299`
   - `src/content/packs/pets/rare_color_morph_companions/p3f_snowfluff_lop_rabbit.js:266,300`
2. **`OralSculpt.condyle` 硬编码半径风险**：151 个调用文件中，低格距/窄头生物需结合 `rig.oral` 扫描复查是否存在粉色髁鼓穿颊（如上述 `vs = 0.005–0.008` 的鱼、蛙、蟹、松鼠、野兔等）。
3. **局部拆骨与特殊结构**：
   - 仅当某物种被要求表现对应动作时才需拆骨：无独立双耳的四足听觉物种（81 个中按需筛选）、6 个非四段翼文件、连体持物的旧人形怪（如 `11_` 第 130 行已指出的活动板甲与菇卫）、连体足底需要精密贴地的个体（如 `11_` 第 131 行指出的菇卫），以及 `c2_mon_treasure_chest_hermit_mimic`（若需完整闭盖）。

#### 桶 D：Phase 4 新增 38 个 `cfam_*` 模块（19 族）的前置同步影响
- `session5_phase4_plan.json` 中的 19 族（8 新增 + 11 经典）在合入或下发前，建议同步 Turn 21 锁定的标准骨名、最小必需锚点（如 `muzzle/seat/back/hand`）与动作声明，避免先交付再返工：
  - **人形/亚人（需独立 `arm_L/R_upper+lower`、可分离持物/挂点、`head/jaw`）**：`boarfolk`、`dragonkin`（另需尾/可选翼）、`goatman`、`vampire`（另需可选翼/斗篷与避光遮眼）、`werewolf`（另需独立 `ear_L/R` 与双爪/尾）、`dryad`、`troll`、`ghoul`、`bandit`、`antfolk`（另需触角/多肢或副肢）。
  - **有翼/四足混合**：`griffin`（四足 + 四段翼）、`harpy`（双足 + 四段翼 + 独立爪）。
  - **四足/小型**：`snow_leopard`、`giant_rat`（均需独立 `ear_L/R` 与尾）。
  - **特殊体态/拟态/元素**：`treant`（树干/枝臂/扎根拟态）、`man_eating_plant`（茎节/大口径颌腔/拟态）、`ghost` / `fire_elemental` / `ice_elemental`（悬浮核心与无腿漂浮）。

---

## 5. 三层分工考量与待 Astra 裁决的开放设计张力

### 5.1 候选三层分工考量

呼应用户 2026-12-17 14:35 的疑问（“下放到素材 Agent 设计，还是提前设计好再交素材 Session”），结合仓库现状（12 个模块自造包装动作被 `phase2Wire` 剥离、54 种非标准骨名前缀、锚点 ID 碎片化），**完全下放素材 Agent 已证实会产生碎片化与静默失效**。对应用户 14:53 拍板的分工标注，候选三层职责边界如下（最终颗粒度由 Astra 裁定）：

1. **Astra（单线程总架构师 + 核心复杂代码）**：
   - 确立动作词典的分层结构、AI 意图到视觉动作的解耦契约、程序化求解器扩展机制与混合/降级规则；
   - 维护 `src/core/creature_motion/**` 与 `src/ai/ecology/**` 的最小共用接口、核心复杂代码（如叠加/接触/校验边界）与最终接线复审；
   - 输出精确 `writePaths` 派工表与面向素材 Session 的“最小骨骼/锚点/动作能力清单”。
2. **本地 Neon Subagents（并行实现与批量确定性修补）**：
   - 在 Astra 锁定的契约内并行实现跨原型通用程序化动作与微行为、补齐 30 族及后续族群的动作矩阵与 `BodyBindings` 生产定义；
   - 并行执行桶 B 批量确定性修补（8 处 `jointLimits`、`strideHz` 核查、12 处自定义包装动作迁移、锚点归一化、`species.json` 3 卡补链、`phase2Wire` 与 `MotionPreview` 同步、9 处 `mouth.upper(loft)` 代码调用修复）及定向单测。
3. **云端素材 Session（完善/新增素材）**：
   - **不负责**发明动作词典、动作名或 AI 逻辑；仅消费锁定后的标准骨架命名、最小必需锚点与“该族需支持的动作能力标签”；
   - 专注 3D 雕刻、连续放样、口腔与接缝质量、必需拆骨（双耳、四段翼、手臂链、独立持物）及极少数“无法靠通用程序化驱动表达”的物种专属结构；承担 Phase 4 的 38 个 `cfam_*`、真正缺失的 `crow`/`wind_sprite`，以及桶 C 中经确认需重雕的个案。

### 5.2 待 Astra 裁决的 12 条开放设计张力

> 以下仅列举设计张力与可选方向，**不预设 Schema、数值阈值或最终架构**。

1. **词典分层与 `actionNames` 兼容性**：是直接横向扩容扁平的 `actionNames`（31 -> N），还是拆分为“通用核心层 + 生态/习性语义层 + 族群/个体专属层”？如何与已冻结的旧存档/回放及 `checkFamilyModel()` 保持兼容？
2. **AI 意图与视觉动作的解耦粒度**：当前 30 族 86 个活动被过度折叠为 17 个 `clip`，但若 1:1 映射又会导致动作库随族群数量爆炸。Astra 应如何定义“活动意图 -> 抽象动作原语 -> 具体驱动变体”的中间层粒度，使 `chat`、`drink`、`maintain_bell`、`parley` 等关键语义不再塌缩为 `roar`/`idle`？
3. **新动作的求解器扩展机制**：当前 `BodyBindings` 只能把专属动作绑定到既有 `31 + 6` 键，无法引入新姿态逻辑。新动作应全部作为通用程序化原语沉淀进 `CreatureMotionDriver`，还是允许 `BodyBindings` 引用可插拔的声明式/纯函数求解器，抑或保留资产模块 `solve()` 的受控逃生舱？
4. **6 个已实现未入库键与 6 个 `variantNames` 的去向**：`trot`、`gallop`、`crouch`、`sit`、`lie_down`（`FittedMotion`）、`preen`（`CreatureMotionDriver:191`）及 `alert` + 5 个 `attack_*` 手持变体，目前游离在 `actionNames` 之外且 `variantNames` 易被 `phase2Wire.js:602-606` 剥离。应正式收编进统一词典、保留独立视觉变体层，还是统一通过 `BodyBindings` 暴露？
5. **缺失动作的降级与权威性边界**：当某模型缺少某涌现动作所需骨骼（如无 `ear_L/R`、无 `arm` 链、无 `muzzle` 锚点）时，是**在准入/入库期硬拒签**，还是**保留 `gaps` 可观测记录并在运行时做显式、不改写玩法裁决的安全视觉回退**（例如无双耳四足仍保留 `listen` 意图，仅退化为转头）？
6. **`phase2Wire.js` 过滤策略与 12 个自定义包装动作**：是否允许 `phase2Wire.js` 保留经 `BodyBindings` / `variantNames` 验证的动作而非仅保留 `actionNames`？12 个 `b6_p2_*.js` 的 `dash`/`curl`/`pulse`/`headbutt`/`stand`/`charge` 与 2 个鹿模块的 `rest` 应统一收编为词典/变体，还是拆除 `handle.animate` 包装？
7. **非标准骨骼（54 种 / 81 文件）与锚点碎片化的收敛方式**：对 `pelvic/dorsal/pincer/antenna/trunk/vocal` 等非标准骨名以及 `snout/beak_tip/saddle` 等同义锚点，应通过声明式角色别名/绑定映射吸收，还是批量重命名既有资产文件？
8. **单 `clip` 采样 vs 上下半身分层叠加**：当前 `CreatureMotionDriver` 每帧仅采样单个 `clip`。面对“边走边看/边嗅/边扛物/边举盾/边举火把/边跛行”等涌现场景，是需要引入轻量分层/骨骼遮罩叠加，还是通过有限的复合原语 + 参数通道（如 `headLook`、`occupiedHands`）先行覆盖？
9. **与 52 种锚点及世界物件的物理接触深度**：营地篝火、警钟、兵器架、树木、水域、座椅、床及可拾取掉落物涉及大量空间交互。哪些动作仅做原地姿态示意即可，哪些必须像 `PostureCycle`/`ForagePose` 一样由权威服务提供真实接触面/目标坐标与 IK 残差验证？
10. **与 `04_`（角色轴/进化/变身）的职责切割**：拉弓、举盾、施法引导、战旗指挥（`tactician/commander`）属于**装备/角色层**还是**物种层**？进化过渡（结茧/蜕皮/仪式）与临时变身（如狼人满月）应复用统一动作词典的过渡状态，还是由独立视觉表现通道承载？
11. **存量 337+ 生物与 Phase 4 38 模块的门禁节奏**：是否应先对“30 个已绑生态族群 + 19 个 Phase 4 新族”启用新词典强约束，对仅在展馆展示、尚未绑定生态的 ~280 条旧目录生物采取“桶 B 确定性修补优先 + 桶 C 按入生态顺序渐进返工”，避免全库一次性阻塞？
12. **人形怪与玩家/居民 `AvatarRig` 的长期收敛**：34 个 `RaceAndSubraceBase` 与 7+ 个人形敌对族共享大量社交、交涉、拾取、坐卧、劳作、武器动作语义。Turn 21 是否应让两者共享同一套高层语义动作词汇表（哪怕底层求解器分别演进），以降低未来 `bandit`/可招募 NPC 同伴的适配成本？
