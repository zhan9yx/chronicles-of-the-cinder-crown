# 22 人形精雕分级、可换装基体与独立表情接口规范（Rev C3 / expressionSpec v1）

> 2026-12-23 试衣执行附录：[英雄素体与分骨穿衣](../architecture_research/HERO_WEARABLE_STANDARD.md)、[全品类通过与接入](../architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)。下文 1.76 m 为旧 V2 标尺。新英雄笼 body_cage_8head_v1 用 1.79 m、7.8–8.0 头身和 0.010 m 绑定格。旧体型、群演和特殊种族保留登记身高。

> 本文档为 *Chronicles of the Cinder Crown* 仓库级**人形角色、同伴与具名/群演 NPC 精雕工艺与面部表情唯一权威标准**，与 [11 物种动作与 Option B 眼部标准](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)、[12 可穿戴装备与玩家骨架](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) 及 [21 唯一统一资产标准](21_UNIFIED_ASSET_STANDARD.md) 协同生效。适用于 Wave-7+ 云端素材会话、本地精雕制作、Web 展馆（`asset-viewer.html`）以及原生 **Godot 4.7 + Rust (`gdext`)** 运行时。

---

## 1. 混合人形精雕分级（Hybrid Voxel Craft Tiers）

全库人形角色统一采用**两档高精度微体素工艺分级**，兼顾旗舰近景表现力与城镇高密度同屏性能；**彻底废除历史 `0.022–0.036 m` 粗方块小人头与 36 三角面悬浮表情贴纸**。

| 分级 | 体素步长 `voxelSizeMeters` | LOD0 目标顶点数 | LOD 阶梯（`lodStep`） | 适用角色范围 | 衣装与面部要求 |
|---|---|---|---|---|---|
| **Tier C（旗舰精雕档）** | **`0.010 m`**（1 cm） | **`~95,000–130,000`** | LOD0 `1` (`0.010 m`) / LOD1 `2` (`0.020 m`) / LOD2 `4` (`0.040 m`) | 可玩主角（Playable Heroes）、队伍同伴（Party Companions）、关键具名 NPC（铁匠 Blacksmith、公会会长 Guild Master、任务领袖 Quest Leads、主要人形首领 Major Bosses） | 必须执行 `Rev C3` 双指数饱满面颊 + `4x2` 可眨眼 Option B 眼部 + 完整 `expressionSpec` v1；主角与可换装同伴须做紧身内衬基体 |
| **Tier B（均衡群演档）** | **`0.012 m`**（1.2 cm） | **`~65,000–75,000`** | LOD0 `1` (`0.012 m`) / LOD1 `2` (`0.024 m`) / LOD2 `4` (`0.048 m`) | 城镇卫兵（Town Guards）、商贩（Merchants）、聚落与主城群演 NPC（Crowd NPCs） | 同套 `Rev C3` 非骷髅面颊放样与 `4x2` Option B 眼部；声明 `expressionSpec` v1（`voxelSizeMeters: 0.012`）；允许一体化固定服饰 |

### 1.1 跨引擎通用硬红线（Tier C 与 Tier B 共守）
1. **零 `three` 导入**：所有新建或返工的人形资产模块与共享表情模块**严禁引入 `three` 或 `three/*`**（由 `scripts/engineering/check-no-new-pack-three.mjs` 拦截），所有位姿、锚点与包围盒使用纯 `{ x, y, z }` / `[x, y, z]` 米制数据。
2. **语义材质绑定**：不得只写裸十六进制色值，所有体素写入必须附带 [`semantic_material_table.json`](../architecture_research/semantic_material_table.json) 中的语义材质键（核心面部通道：**`eye_cornea` = ID `30`**、**`eyelid_skin` = ID `31`**、**`skin_living` = ID `32`**；另含 `forged_metal`、`fabric`、`silk`、`fur`、`timber`、`glaze` 等）。
3. **肌理缩放与面部平滑度**：布料、皮革、毛发、金属使用 `VoxelV3SurfaceCraft.paint(...)` 随 `vs` 比例缩放采样；面部 `skin_living` 须采用高底色混合度（`blendBase = 0.88–0.93`）的细腻暖肤过渡，**严禁在面颊上出现斑驳裂纹灰泥噪点**。
4. **标准尺度与原点**：标准人类参考身高 **`1.76 m`**，双足着地平面 `footPlaneY === 0`，右手法则 `+X` 向右、`+Y` 向上、`+Z` 朝前；其他种族（如盾矮人铁匠约 `1.39–1.46 m`）保持各自真实解剖比例并兼容 `Petite (0.88x)` / `Standard (1.00x)` / `Stout (1.14x)` 三档体型缩放。
5. **零顶层构建**：模块顶层严禁同步调用 `build()`、`buildVisual()`、`meshWithBakedAO()`、`new VoxelCraftGrid()` 或 `grid()`。

---

## 2. 定版 `Rev C3` 非骷髅面型与 `4x2` 可眨眼规范

用户已正式拍板锁定 **`Rev C3`（非骷髅饱满面颊 + `4x2` 锐利 RPG 微体素眼 + 三态整格快门眨眼）** 为人形面部唯一规范。

### 2.1 双指数饱满面颊头颅放样（Non-Skull Dual-Exponent Contour）
传统单指数椭球会在面颊与眼眶外缘形成过快回撤，在体素化后呈现凹颊、尖下巴和骷髅眼洞感。所有人形头颅必须采用**前后分离双指数超椭圆放样**（`loftHeadYM`）：

```text
正面（z >= cz）：(|(x - cx) / rx|)^expFront + (|(z - cz) / rzFront|)^expFront <= 1
背面（z <  cz）：(|(x - cx) / rx|)^expBack  + (|(z - cz) / rzBack |)^expBack  <= 1
```

| 头颅垂直区间（归一化 `t`） | 正面指数 `expFront` | 背面指数 `expBack` | 造型目标与硬要求 |
|---|---:|---:|---|
| 下颌与下巴（`0.00 <= t < 0.16`） | `2.6 -> 3.4` 平滑过渡 | `2.05` | 坚实匀称的英雄下颌线，**严禁尖嘴骷髅下巴** |
| 中面部与面颊（`0.16 <= t < 0.60`） | **`3.6`**（宽脸矮人 `3.5`） | **`2.05`** | 面颊饱满平滑，与眼眶前平面自然齐平，**彻底消除凹颊与眼周悬崖断层** |
| 颅顶穹隆（`0.60 <= t <= 1.00`） | `3.6 -> 2.1` 平滑收圆 | `2.05` | 自然圆润的头顶弧度，留出刘海与头盔贴合空间 |

- **面部结构比例与材质**：
  - 鼻梁仅前凸 `1` 格（矮人宽鼻可至 `2` 格），鼻底以柔和暖肤色收口，**严禁掏黑色鼻洞**。
  - 颧颊与额头仅施克制暖色微过渡，**严禁大块暗红污渍或黑褐色骷髅阴影**。
  - 刘海须在眉弓上方留出清晰净空，确保眉毛动态抬压与眼部视线完整可读。

### 2.2 `recessDepth = 1` 洁净 Option B 眼窝与 `4x2` 锐利 RPG 视线
严格继承 [Skill 11 §4](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) Option B 铁律，并细化为人型 `Rev C3` 唯一排布：

1. **严禁四类废案形态**：
   - **零 `2v` 深坑骷髅眼洞**：眼眶内凹深度严格锁定 **`recessDepthV = 1`**（`0.010 m` 下为 `1 cm` 浅窝，角膜平面 `corneaZ = orbitFrontZV - 1`）。
   - **零深色眼周暗圈**：眼眶侧壁与下缘使用平滑暖肤过渡（`skinBaseHex` / `lerp(skinBaseHex, skinWarmHex, 0.42)`），**严禁画深褐眼圈或黑眼袋护目镜框**。
   - **零迪士尼式 `5x4` 大圆眼与双白星高光**：严禁过高的圆椭圆卡通眼与双点闪烁白星。
   - **零平滑几何与零重复眼**：严禁 `SphereGeometry` / `CircleGeometry` / 贴片；每侧仅允许一只眼，升级旧角色时必须先 `g.clear()` 原眼位再原位重雕。
2. **`4x2` 横向锐利 RPG 视线排布（`eyeWidthV = 4`, `eyeHeightV = 2`, `bridgeHalfV = 2`）**：
   - 眼窝后方（`corneaZ - 2 .. corneaZ - 1`）必须铺设实心不透光背衬（如 `0x201a18`），绝不掏空头颅。
   - 水平 `4` 格按 `ix = 0, 1, 2, 3` 排布（均赋语义材质 **`eye_cornea` ID `30`**，向后延伸至 `corneaZ - 1` 防侧视缝隙）：
     - `ix = 0` 与 `ix = 3`（两侧眼角）：暖象牙白巩膜（`scleraHex = #e4ded3`，顶行 `yTopV` 微压暗 `0.85x` 模拟上睑投影，严禁刺眼 `#ffffff`）。
     - `ix = 1`（顶行 `yTopV`）：沉稳深色瞳孔核（`pupilHex = #131720`）；底行 `yBotV`：深调虹膜（`shade(irisHex, 0.74)`）。
     - `ix = 2`（顶行 `yTopV`）：单点克制眼神光（浅钢蓝微提亮 `lerp(irisBright, 0xcadbe9, 0.45)`，非纯白卡通大星）；底行 `yBotV`：明调虹膜（`shade(irisHex, 1.25)`）。
3. **齐平硬边上眼睑（赋语义材质 `eyelid_skin` ID `31`）**：
   - 上眼睑位于 `yTopV + 1`，与 `orbitFrontZV` 齐平（绝不前凸出悬崖屋檐），外眼角 `wingX` 置 `1` 格齐平微翼睫线（`lashStyle = 'straight_wing'`）。
   - 下眼睑位于 `yBotV - 1`，齐平贴肤过渡。

### 2.3 经验证的三态体素快门眨眼（`open01 = 1.0 / 0.5 / 0.0`）
眼睑采用整格正交向下滑动快门（`shutterMode: 'flush_upper_shutter'`），**严禁平滑缩放或斜切面片**，保证任一状态头颅均为**单一实心连通部件**：

| 眨眼/开合状态 | `open01` 阈值 | 实际体素表现（`4x2` 眼窝） | 质量硬门禁 |
|---|---|---|---|
| **全睁（`open`）** | `>= 0.75`（基准 `1.0`） | 完整暴露 `yTopV` 与 `yBotV` 两行 `eye_cornea`；若同时启用 `lowerLidLift01 >= 0.5`（如 `happy` 微笑），底行抬起暖颊肤色形成笑眼，顶行保留明眸 | 双眼对称、眼神聚焦、无深眶暗圈 |
| **半闭（`half`）** | `[0.25, 0.75)`（基准 `0.5`） | 上睑快门实心下移 `1` 格完全盖住 `yTopV`（从 `corneaZ` 到 `orbitFrontZV` 实心填满），前沿落深色睫毛边；`yBotV` 露出清晰下视线（怒目/忧郁配合 `gazeOffsetV: [0, -1]` 将瞳孔下移至可见下格） | 实心无缝、零浮空睫毛砖 |
| **全闭（`closed`）** | `< 0.25`（基准 `0.0`） | 整个 `4x2` 眼窝由 `eyelid_skin` 与脸面齐平完全封实，底行渲染利落闭合睫线（`closed_flat` 平直 / `wince_chevron` 受击紧闭 / `sleepy_soft` 休憩柔睫） | **零蓝色/彩色虹膜像素泄漏、零空洞、单一实心连通头颅** |

---

## 3. 可换装主角紧身内衬基体 vs 固定服饰 NPC 与规范骨骼命名

### 3.1 可玩主角紧身内衬基体（Swappable Playable Hero Under-Tunic Body）
历史 287 条衣装目录含 16 款发型。旧件源雕刻 `0.005–0.010 m` 并沿用 V2 标尺。进入新笼前必须分骨、转换为新笼坐标并通过真身验收。下列约束用于主角和可换装同伴的动态换装。

1. **必须制作紧身内衬基础体（Tier C `0.010 m`）**：
   - 主角基础体仅雕刻贴身束腰内衣（Under-Tunic）、修身衬裤、贴合足部与完整精雕头/颈/手。
   - **严禁在可换装主角基础体上硬焊厚重披风、宽大肩甲、外袍摆尾、腰挂剑鞘或药水瓶**；这些均作为独立 `wearable` 装备按 `WearableFitter` / `WearableMounts` 动态挂接。
2. **四层净空对齐（沿用 Skill 12 / `Rig.d.ts`）**：
   - Layer 0：基础体皮肤与贴身内衬
   - Layer 1（贴身内衣）：`8–15 mm`
   - Layer 2（外衣/长袍/长裤）：`18–30 mm`
   - Layer 3（重甲/护胫/刚性肩甲）：`32–50 mm`
   - Layer 4（披风/背包/挂件）：`52–90 mm`
3. **`bodyMask` 分区隐藏与永久保护区铁律**：
   - 基础体按 `Rig.d.ts` 的 17 个标准 `BodyRegionId`（叠加运行时 `HEAD` 共 18 区：`CHEST`、`BACK`、`ABDOMEN`、`PELVIS`、`UPPER_ARM_L`、`UPPER_ARM_R`、`FOREARM_L`、`FOREARM_R`、`THIGH_L`、`THIGH_R`、`SHIN_L`、`SHIN_R`、`FOOT_L`、`FOOT_R`、`NECK`、`HAND_L`、`HAND_R`、`HEAD`）标记可隐藏区块（`bodyMask`）。
   - 仅当装备 `coverageMask` 完全覆盖某区（`coverage >= 1.0`）时隐藏对应内衬块；**严禁任何装备剔除 `HEAD`、`NECK`、`HAND_L`、`HAND_R`**（以及 `INNER_SHELL`、`NECKLINE`、`SEAM_*` 接缝保护带，Godot 侧由 `WearableFitter.PROTECTED_BODY_REGIONS` 强制拦截）。

### 3.2 固定具名 NPC 与群演服饰策略
- **固定具名 NPC**（如铁匠 Bren、公会导师、旅店老板等不参与玩家自由换装的角色）可直接采用**一体化招牌服饰（Baked Signature Outfits）**雕刻（如重型锻造皮围裙、工具腰带、金属护腕、发箍与编辫胡须），亦可按需要选用内衬基体 + 可换装装备。
- **城镇卫兵与群演 NPC**（Tier B `0.012 m`）默认采用一体化轻量化固定服饰，或按兵种/行业套装组合，LOD0 控制在 `~65k–75k` 顶点。

### 3.3 统一规范骨骼命名（20 根 `AvatarRig` 主骨 + 5 根面部骨骼）
所有新制作的人形主角、同伴与 NPC 骨架**统一采用 `AvatarRig` 点分驼峰（dot-camelCase）命名**，与 `src/contracts/Rig.d.ts`、`src/physics/RigAttachmentResolver.js` 及 `godot/scripts/wearable_fitter.gd`（`SLOT_BONE_CANDIDATES`）100% 原生对接，严禁在同一角色内混写 `arm_L_upper` 与 `upperArm.L`：

| 分组 | 数量 | 精确规范骨名 | 父子层级 / 用途说明 |
|---|---:|---|---|
| 躯干主链 | 6 | `root`, `pelvis`, `spine`, `chest`, `neck`, `head` | `root -> pelvis -> spine -> chest -> neck -> head` |
| 双臂链 | 8 | `shoulder.L`, `shoulder.R`, `upperArm.L`, `upperArm.R`, `forearm.L`, `forearm.R`, `hand.L`, `hand.R` | `chest -> shoulder.L/R -> upperArm.L/R -> forearm.L/R -> hand.L/R` |
| 双腿链 | 6 | `thigh.L`, `thigh.R`, `shin.L`, `shin.R`, `foot.L`, `foot.R` | `pelvis -> thigh.L/R -> shin.L/R -> foot.L/R` |
| **面部扩展骨** | **5** | **`jaw`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`** | 均挂接在 `head` 下；驱动口颌、左右眼睑快门与左右独立眉毛 |

- **标准挂点（Sockets）**：`grip.L`、`grip.R`、`belt.L`、`belt.R`、`back.high`、`back.low`、`cape.root`、`head.crown`、`head.face`。
- **兼容说明**：`WearableFitter` 同时内置了对旧式 `snake_case` 骨名的兼容回退列表，但**所有 Wave-7+ 新建与翻新的人形资产必须严格输出上述 20 + 5 规范点分驼峰骨名**。

---

## 4. 独立纯数据表情接口（`expressionSpec` v1）

`expressionSpec` v1 是独立于 `eyeSockets[]` 与 `motionFit` 的纯数据面部侧车契约，权威实现位于零依赖模块 [`src/content/packs/shared/FacialExpressionContract.js`](../../src/content/packs/shared/FacialExpressionContract.js)，同时支撑 JS 展馆（`asset-viewer.html`）与原生 Godot 4.7（`.meta.json` 侧车）驱动完全一致的表情、眨眼与口型状态。

### 4.1 强制解耦铁律
1. **与 `eyeSockets[]` 严格分离**：`expressionSpec` 不嵌入、不复制眼眶包围盒或角膜网格；`channels.eyelids.socketRefs` 仅以字符串数组（如 `['L', 'R']`）引用 `eyeSockets[].side`。
2. **与 `motionFit` 严格分离**：`expressionSpec` 严禁包含 `motionFit` 步态/足迹数据，也不得修改主骨骼步态与 `root` 位移。
3. **100% 纯 JSON 可序列化数据**：零 `three` 导入、零回调函数、零运行时对象引用；所有局部坐标采用 `head` 骨局部米制坐标（`+X` 右、`+Y` 上、`+Z` 前）。
4. **语义材质通道映射**：`eye_cornea`（ID `30`）、`eyelid_skin`（ID `31`）、`skin_living`（ID `32`）。

### 4.2 `expressionSpec` v1 完整字段规范

```json
{
  "version": 1,
  "rigTarget": "humanoid_face",
  "voxelSizeMeters": 0.010,
  "channels": {
    "eyelids": {
      "socketRefs": ["L", "R"],
      "eyeWidthV": 4,
      "eyeHeightV": 2,
      "recessDepthV": 1,
      "open01": 1.0,
      "asymmetry": { "L": 0.0, "R": 0.0 },
      "lowerLidLift01": 0.0,
      "gazeOffsetV": [0, 0],
      "shutterMode": "flush_upper_shutter",
      "lashHex": "#261d18",
      "eyelidHex": "#d8a47c",
      "lashStyle": "straight_wing"
    },
    "brows": {
      "bone": "head",
      "restOffset": { "raiseV": 0, "tiltDeg": 0 },
      "quantizeConnectivity": "adjacent_dy_le_1",
      "tiltConvention": "positive_inner_down_furrow_negative_inner_up_droop",
      "parts": [
        {
          "id": "brow_L",
          "side": "L",
          "bone": "head",
          "anchor": [-0.04, 0.14, 0.10],
          "bounds": { "min": [-0.06, 0.13, 0.09], "max": [-0.01, 0.16, 0.11] },
          "widthV": 5,
          "thicknessV": 1,
          "reliefZ": 0,
          "hex": "#382215",
          "raiseV": 0,
          "tiltDeg": 0
        },
        {
          "id": "brow_R",
          "side": "R",
          "bone": "head",
          "anchor": [0.04, 0.14, 0.10],
          "bounds": { "min": [0.01, 0.13, 0.09], "max": [0.06, 0.16, 0.11] },
          "widthV": 5,
          "thicknessV": 1,
          "reliefZ": 0,
          "hex": "#382215",
          "raiseV": 0,
          "tiltDeg": 0
        }
      ]
    },
    "mouth": {
      "bone": "head",
      "anchor": [0.0, 0.05, 0.09],
      "bounds": { "min": [-0.02, 0.04, 0.08], "max": [0.03, 0.07, 0.10] },
      "planeStyle": "flush_or_1v_recessed_swappable_plate",
      "defaultPose": "neutral",
      "lipHex": "#d69d80",
      "lipCornerHex": "#c2866b",
      "backingHex": "#331614",
      "teethHex": "#dfd6c7",
      "preserveMustache": false,
      "poses": [
        "neutral",
        "smile_warm",
        "smirk_side",
        "frown_stern",
        "grimace_tense",
        "open_talk_small",
        "open_talk_wide",
        "gasp_o",
        "calm_rest"
      ]
    },
    "overlays": {
      "cheekFlush01": 0.0,
      "cheekFlushHex": "#df7466",
      "cheekBounds": {
        "L": { "min": [-0.06, 0.07, 0.08], "max": [-0.01, 0.10, 0.11] },
        "R": { "min": [0.02, 0.07, 0.08], "max": [0.07, 0.10, 0.11] }
      },
      "eyeGlow01": 0.0,
      "eyeGlowHex": "#a8d8ff"
    }
  }
}
```

#### 四大通道关键规则
1. **眼睑通道（`channels.eyelids`）**：
   - `recessDepthV` 恒为 `1`；`shutterMode` 恒为 `'flush_upper_shutter'`；`open01`、`lowerLidLift01` 取 `[0, 1]`；`asymmetry.L/R` 取 `[-1, 1]`；`gazeOffsetV` 为 `[dx, dy]` 整数格偏移，每轴 `[-1, 1]`。
   - `lashStyle` 仅允许 6 个规范值（`CANONICAL_LASH_STYLES`）：`straight_wing`、`closed_flat`、`glare_slant`、`droop_soft`、`wince_chevron`、`sleepy_soft`。
2. **眉毛通道（`channels.brows`）**：
   - **常驻基线 `restOffset`**：`{ raiseV: [-1..1], tiltDeg: [-18..18] }`。例如威严矮人老匠 Bren 可设 `{ raiseV: 0, tiltDeg: 6 }`，让 `neutral` 自带沉稳眉角而不破坏全局 12 套预设的相对叠加。
   - **倾角方向约定（`tiltConvention`）**：正值（`+1..+18`）压低内眉角朝鼻梁皱起（专注/怒目）；负值（`-1..-18`）抬高内眉角、下垂外眉角（忧郁/受击/柔眉）。
   - **防浮空连贯铁律（`|deltaY| <= 1`）**：将 `tiltDeg` 量化到眉毛各列体素 Y 偏移时，任意相邻 X 列必须严格满足 **`|dy[i] - dy[i - 1]| <= 1`**，且每一列向后与额头表皮实体桥接，**严禁出现悬空孤立眉毛砖块**；`reliefZ` 限制在 `0..2`（常规角色 `0` 齐平，矮人浓眉 `1`，严禁 `>= 3` 悬崖眉骨）。
3. **口型通道（`channels.mouth`）**：
   - 采用 **`flush_or_1v_recessed_swappable_plate`** 策略：闭合/浅笑唇线完全齐平面颊皮肤平面（**严禁外凸嘴唇厚板**）；张口/咬牙姿态严格内凹 `1` 格，并以 `backingHex` 深暗色实心口腔背板封底（**严禁透空见脑后**）。
   - **有胡须角色保护（`preserveMustache: true`）**：保留上唇八字胡（如 Bren `y >= 121`）及下垂胡辫（`y <= 117`）100% 完整，所有离散口型板严格锚定在八字胡正下方 `1v` 内凹开口窗内切换。
   - **全部 9 个规范离散口型（`CANONICAL_MOUTH_POSES`）**：

| # | 口型键名 | 平面形态 | 适用情绪与语义 |
|---:|---|---|---|
| 1 | `neutral` | 齐平 | 常态平静自然唇线 |
| 2 | `smile_warm` | 齐平（胡须角色露暖齿） | 微笑、友好互动、愉悦 |
| 3 | `smirk_side` | 齐平 | 单侧挑唇轻笑、自信调侃 |
| 4 | `frown_stern` | 齐平 | 专注、战意、忧郁、凝重下弯唇 |
| 5 | `grimace_tense` | `1v` 内凹 + 暗背衬 + 咬牙暖齿 | 怒目、受击吃痛、战斗咬牙 |
| 6 | `open_talk_small` | `1v` 内凹 + 暗背衬 | 轻声对白、低音量口型同步 |
| 7 | `open_talk_wide` | `1v` 内凹 + 暗背衬 + 上齿 + 舌色 | 洪亮对话、大声呼喊、高音量口型同步 |
| 8 | `gasp_o` | `1v` 内凹 + 暗背衬 + 环唇 | 惊讶、惊呼 O 型口 |
| 9 | `calm_rest` | 齐平 | 闭眼休憩、熟睡平和浅唇 |

4. **情绪叠层通道（`channels.overlays`）**：
   - `cheekFlush01`（`[0, 1]`）与 `cheekFlushHex` / `cheekBounds.{L,R}`：控制羞涩、微笑、饮酒或激怒时的颧颊微红晕染（不改变几何轮廓）。
   - `eyeGlow01`（`[0, 1]`）与 `eyeGlowHex`：控制专注战意、怒目或施法时的角膜高光/微发光增强。

### 4.3 10 个规范 RPG 表情预设 + 2 个眨眼基准态（共 12 态）

| 预设键名 | 中文标签 | `open01` | `asymmetry (L, R)` | `lowerLidLift01` | `gazeOffsetV` | `lashStyle` | 眉 L `(raiseV, tiltDeg)` | 眉 R `(raiseV, tiltDeg)` | `mouth` | `cheekFlush01` | `eyeGlow01` |
|---|---|---:|---|---:|---|---|---:|---:|---|---:|---:|
| `neutral` | 常态 | `1.0` | `0, 0` | `0.0` | `[0, 0]` | `straight_wing` | `(0, 0)` | `(0, 0)` | `neutral` | `0.00` | `0.00` |
| `happy` | 微笑 | `1.0` | `0, 0` | `1.0` | `[0, 0]` | `straight_wing` | `(+1, -5)` | `(+1, -5)` | `smile_warm` | `0.36` | `0.24` |
| `smirk` | 挑眉轻笑 | `1.0` | `0, -0.5` | `0.0` | `[+1, 0]` | `straight_wing` | `(+1, -6)` | `(0, +12)` | `smirk_side` | `0.10` | `0.14` |
| `determined` | 专注战意 | `1.0` | `0, 0` | `0.0` | `[0, 0]` | `straight_wing` | `(0, +12)` | `(0, +12)` | `frown_stern` | `0.00` | `0.55` |
| `angry` | 怒目 | `0.5` | `0, 0` | `0.0` | `[0, -1]` | `glare_slant` | `(-1, +18)` | `(-1, +18)` | `grimace_tense` | `0.34` | `0.45` |
| `sad` | 忧郁 | `0.5` | `0, 0` | `0.0` | `[0, -1]` | `droop_soft` | `(0, -16)` | `(0, -16)` | `frown_stern` | `0.00` | `0.00` |
| `surprised` | 惊讶 | `1.0` | `0, 0` | `0.0` | `[0, 0]` | `straight_wing` | `(+1, -6)` | `(+1, -6)` | `gasp_o` | `0.06` | `0.25` |
| `hurt` | 受击吃痛 | `0.0` | `0, 0` | `1.0` | `[0, 0]` | `wince_chevron` | `(-1, -14)` | `(-1, -14)` | `grimace_tense` | `0.36` | `0.00` |
| `talking` | 对话口型 | `1.0` | `0, 0` | `0.0` | `[0, 0]` | `straight_wing` | `(0, -4)` | `(0, -4)` | `open_talk_wide` | `0.00` | `0.08` |
| `sleepy` | 闭眼休憩 | `0.0` | `0, 0` | `0.0` | `[0, 0]` | `sleepy_soft` | `(-1, -6)` | `(-1, -6)` | `calm_rest` | `0.16` | `0.00` |
| `blink_half` | 眨眼半闭 | `0.5` | `0, 0` | `0.0` | `[0, 0]` | `straight_wing` | `(0, 0)` | `(0, 0)` | `neutral` | `0.00` | `0.00` |
| `blink_closed` | 眨眼全闭 | `0.0` | `0, 0` | `0.0` | `[0, 0]` | `closed_flat` | `(0, 0)` | `(0, 0)` | `neutral` | `0.00` | `0.00` |

### 4.4 跨引擎运行时方法与求值契约
JS 展馆与 Godot 4.7 统一实现以下 3 个高层驱动方法，并共享 [`src/content/packs/shared/FacialExpressionContract.js`](../../src/content/packs/shared/FacialExpressionContract.js) 的确定性求值语义：

1. **`setExpression(name, blend01 = 1.0)`**：
   - 将连续权重（`open01`、`asymmetry`、`lowerLidLift01`、`cheekFlush01`、`eyeGlow01`、眉毛 `raiseV` 与 `tiltDeg`）在 `neutral` 与 `presets[name]` 之间按 `clamp(blend01, 0, 1)` 线性插值；`raiseV` 四舍五入并叠加 `brows.restOffset.raiseV` 后钳制到 `[-1, 1]`，`tiltDeg` 叠加 `brows.restOffset.tiltDeg` 后钳制到 `[-18, 18]`。
   - 离散口型 `mouth` 与睫线形态 `lashStyle` 在 `blend01 >= 0.5` 时切换至目标预设。
   - 传入未知预设名时安全回退至 `neutral`（`fallbackUsed: true`），绝不抛错崩溃或留下非法状态。
2. **`triggerBlink(durationMs = 150)`**：
   - 将归一化眨眼进度 `blinkPhase01` 映射为分段快门乘法因子：
     - 闭合段 `[0.00, 0.35)`：`1 - blinkPhase01 / 0.35`
     - 全闭保持段 `[0.35, 0.55]`：`0.0`
     - 睁开段 `(0.55, 1.00]`：`(blinkPhase01 - 0.55) / 0.45`
   - 乘法叠加到当前 `open01` 及左右眼开度（`L` / `R`），确保 `hurt` / `sleepy` 等原本闭眼的表情在眨眼脉冲下仍保持闭合，且全闭保持段左右眼开度严格归零（零虹膜泄漏）。
3. **`setTalkAmplitude(amp01 = 0.0)`**：
   - 仅覆写 `mouth` 通道，不干扰眼睑、眉毛与红晕叠层：
     - `amp01 < 0.18`：沿用当前表情预设口型
     - `0.18 <= amp01 < 0.60`：切至 `open_talk_small`
     - `amp01 >= 0.60`：切至 `open_talk_wide`
4. **双端渲染映射**：
   - **JS 展馆（`asset-viewer.html`）**：按 `resolveExpressionState(...)` 局部重绘面部体素块或切换预烘焙口型板缓冲、整格眼睑快门、`brow.L/R` 量化偏移与着色器染色参数。
   - **Godot 4.7（`godot/`）**：从导出侧车 `.meta.json` 读取 `expressionSpec`，按相同求值曲线驱动离散口型 `MeshInstance3D` 可见性、`eyelid.L/R` 在 `eyeSockets` 包围盒内的整格快门位姿、`brow.L/R` 量化位移/旋转，以及 `voxel_atlas.gdshader` 参数 `u_cheek_flush_01` / `u_eye_glow_01`。

```js
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
  resolveExpressionState,
} from '../shared/FacialExpressionContract.js';

export const expressionSpec = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.010,
  channels: {
    brows: { restOffset: { raiseV: 0, tiltDeg: 6 } },
    mouth: { preserveMustache: true, lipHex: '#9d5342' },
  },
});

const check = validateExpressionSpec(expressionSpec);
if (!check.ok) throw new Error(check.errors.map((e) => e.code).join(','));

const frame = resolveExpressionState(expressionSpec, {
  preset: 'angry',
  blend01: 1.0,
  blinkPhase01: 0.45,
  talkAmplitude01: 0.72,
});
// frame.eyelids.open01 === 0, frame.eyelids.shutterState === 'closed', frame.mouth === 'open_talk_wide'
```

---

## 5. Wave-7 云端素材会话复制即用检查单与自动化验收规则

### 5.1 Copy-Paste Authoring Checklist（可直接贴入 Wave-7 Gemini Web Session Prompt）

```markdown
### Skill 22 人形精雕与独立表情强制检查单（Wave-7 必守）
1. **精度分级**：
   - 主角 / 同伴 / 关键具名 NPC / 主要首领：**Tier C `0.010 m`**（LOD0 ~95k–130k 顶点）。
   - 城镇卫兵 / 商贩 / 群演 NPC：**Tier B `0.012 m`**（LOD0 ~65k–75k 顶点）。
2. **Rev C3 非骷髅面型与 4x2 Option B 眼部**：
   - 头颅使用前后双指数放样（中面部 `expFront = 3.6` / 矮人 `3.5`，后颅 `expBack = 2.05`），面颊饱满平滑（`skin_living` ID `32`，高 `blendBase = 0.88–0.93`），零凹颊、零骷髅下巴、零斑驳灰泥。
   - 眼窝严格 `recessDepthV = 1`、`4x2` 横向锐利 RPG 视线（`eye_cornea` ID `30` + `eyelid_skin` ID `31`），零 `2v` 深坑、零眼周暗圈、零 `5x4` 迪士尼圆眼与双白星、零 `SphereGeometry`、零重复眼。
   - 眨眼三态（`open01 = 1.0 / 0.5 / 0.0`）走齐平正交上睑快门；闭眼时零蓝色虹膜像素泄漏，头颅保持单一实心连通部件。
3. **可换装内衬体 vs 固定服饰与统一骨名**：
   - 可玩主角与可换装同伴必须是 `0.010 m` **紧身内衬基体**，标注 `bodyMask` 可隐藏分区并永久保护 `HEAD`、`NECK`、`HAND_L`、`HAND_R`；严禁硬焊披风/宽肩甲/腰挂武器。
   - 固定具名 NPC 与群演可穿一体化招牌服饰。
   - 骨架统一采用 20 根 `AvatarRig` 点分驼峰骨名（`root`, `pelvis`, `spine`, `chest`, `neck`, `head`, `shoulder.L/R`, `upperArm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`, `foot.L/R`）+ 5 根面部子骨（`jaw`, `eyelid.L/R`, `brow.L/R`）。
4. **独立 `expressionSpec` v1 导出**：
   - 从 `src/content/packs/shared/FacialExpressionContract.js` 构造并校验 `expressionSpec`（`validateExpressionSpec(expressionSpec).ok === true`），与 `eyeSockets[]`、`motionFit` 完全解耦。
   - 眉毛遵循相邻列 `|deltaY| <= 1` 防浮空规则；口型含全部 9 种齐平/`1v` 内凹离散口型板（实心深暗背衬，有胡须角色须设 `preserveMustache: true`）。
5. **跨引擎纯净度与交付前自查**：
   - 零 `three` 导入、零模块顶层同步 `build()`、零带空格中点、零 emoji、零外部 IP 禁词。
   - 打包前必须离线渲染正视 + 45° 特写多角度图（含 `neutral`、`blink_half`、`blink_closed`、`happy`、`angry`、`sad`、`surprised`、`talking` 关键帧）并逐张识图自检；发现问题直接原地修复、重出图复验后再打单卡整合 ZIP。
```

### 5.2 自动化校验规则与入库门禁

| 校验项 | 执行命令 / API | 通过标准（Fail-Closed） |
|---|---|---|
| 表情契约单元测试 | `node --test tests/facial-expression-contract.test.js` | 100% 用例通过 |
| `expressionSpec` 静态结构校验 | `validateExpressionSpec(spec)` | `ok === true`、`errors.length === 0`（版本 `1`、`recessDepthV === 1`、非迪士尼 `5x4` 眼、9 离散口型全齐、12 预设全齐、零 `eyeSockets`/`motionFit` 耦合、零函数、`|deltaY| <= 1`、零非法字符） |
| 零新增 `three` 导入门禁 | `node scripts/engineering/check-no-new-pack-three.mjs` | `violations === 0` |
| 文案、IP 与字符卫生门禁 | `npm run eng:copy-ip`（单文件严格：`node scripts/engineering/check-copy-and-ip.mjs --strict <path>`） | `errors === 0`、零 `' \u00b7 '`、零 Unicode emoji |
| 资产防降质门禁 | `node scripts/engineering/check-asset-quality-regression.mjs --file <path> --strict` | 零顶层 `build()`、零精度退化、零字符违规 |

#### `validateExpressionSpec(spec)` 核心拦截错误码速查
- 根级与解耦：`INVALID_SPEC_ROOT`、`UNSUPPORTED_VERSION`、`INVALID_RIG_TARGET`、`VOXEL_SIZE_OUT_OF_RANGE`、`COUPLED_FORBIDDEN_FIELD`、`NON_DATA_FUNCTION_FORBIDDEN`、`SPACED_DOT_FORBIDDEN`、`EMOJI_FORBIDDEN`
- 眼睑与眼窝：`MISSING_EYELIDS`、`INVALID_SOCKET_REFS`、`INVALID_EYE_DIMENSIONS`、`FORBIDDEN_OVERSIZED_DISNEY_EYE`、`INVALID_RECESS_DEPTH`、`INVALID_SHUTTER_MODE`、`INVALID_LASH_STYLE`、`OUT_OF_RANGE`、`INVALID_HEX_COLOR`
- 眉毛与连通性：`MISSING_BROWS`、`INVALID_BROW_BONE`、`INVALID_BROW_PARTS`、`INVALID_BROW_CONNECTIVITY`、`BROW_CONNECTIVITY_VIOLATION`、`BROW_RELIEF_OVERHANG`
- 口型与叠层：`MISSING_MOUTH`、`INVALID_MOUTH_BONE`、`INVALID_MOUTH_PLANE_STYLE`、`INVALID_MOUTH_POSES`、`MISSING_CANONICAL_MOUTH_POSE`、`INVALID_DEFAULT_MOUTH_POSE`、`INVALID_BOUNDS`、`MISSING_OVERLAYS`
- 预设完整性：`MISSING_PRESETS`、`MISSING_CANONICAL_PRESET`、`INVALID_PRESET`

### 5.3 模块化人形架构 V2、统一冻结门禁与实装入口同步（WP-AC07 / WP-AC31）

1. **机读标准与角色数据真源**：
   - 全部人形与面部组件门禁规则同步冻结于 [`data/asset_standards/humanoids.v1.json`](../../data/asset_standards/humanoids.v1.json) 与 [`data/asset_standards/components.v1.json`](../../data/asset_standards/components.v1.json)；体型、面型、调色板与种族外观档案位于 [`data/characters/appearance.schema.json`](../../data/characters/appearance.schema.json)、[`body_profiles.json`](../../data/characters/body_profiles.json)、[`face_profiles.json`](../../data/characters/face_profiles.json)、[`palette_sets.json`](../../data/characters/palette_sets.json) 与 [`race_appearance_profiles.json`](../../data/characters/race_appearance_profiles.json)。
   - 语义材质表 [`docs/architecture_research/semantic_material_table.json`](../architecture_research/semantic_material_table.json) 锁定通道 `30 = eye_cornea`、`31 = eyelid_skin`、`32 = skin_living`；实心体素严格使用 1-based `matId >= 1`（`zero_indexed_mat_id` 一律拒收）。
2. **双端真实消费者入口**：
   - JS 展馆与角色工坊：[`src/avatar/HeadModule.js`](../../src/avatar/HeadModule.js)、[`src/avatar/HumanoidBodyCage.js`](../../src/avatar/HumanoidBodyCage.js)、[`src/avatar/AppearanceComponents.js`](../../src/avatar/AppearanceComponents.js)、[`src/avatar/CharacterAssembler.js`](../../src/avatar/CharacterAssembler.js)、[`src/avatar/ExpressionBinding.js`](../../src/avatar/ExpressionBinding.js)、[`src/dev/showcase/CharacterStudio.js`](../../src/dev/showcase/CharacterStudio.js)。
   - Godot 4.7 原生运行时：[`godot/scripts/character_assembler.gd`](../../godot/scripts/character_assembler.gd)、[`godot/scripts/facial_channels.gd`](../../godot/scripts/facial_channels.gd)、[`godot/scripts/npc_appearance_presenter.gd`](../../godot/scripts/npc_appearance_presenter.gd)。
3. **统一门禁命令**：
   - `node scripts/engineering/check-asset-standard.mjs --domain humanoid --json`（聚合 [`character-standard-checks.mjs`](../../scripts/engineering/lib/character-standard-checks.mjs)、`validateExpressionSpec`、`detectDuplicateEyesInSource`、`detectZeroIndexedMatId` 与 `detectForbiddenThreeImport`）。
   - `node --test tests/facial-expression-contract.test.js tests/character-standard-checks.test.js tests/character-v2-schema.test.js tests/asset-standard-integration.test.js`。
