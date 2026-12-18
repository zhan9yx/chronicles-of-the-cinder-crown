# Turn 25 全目录生物动作取证审计报告与 Astra 核心外科修复清单

> **归档日期**：2026-12-18  
> **审计覆盖**：启用目录全部 375 条生物/角色候选条目（337 条四类生物基类 + 17 种族 + 12 职业 + 9 雇佣 NPC，剔除 4 件马车与静态条目后共 **354** 件可驱动关节生物，对应 371 生物/角色主干口径），在 30 Hz 下对每件实建模型采样 2.0–2.5 秒。  
> **自动化复现入口**：`scripts/engineering/check-motion-quality.mjs`（支持 `--self-check`、`--parity-only`、`--sample`、`--entry <id>`、`--all`、`--json`）。  
> **配套原生升级**：`rust/seed_core/src/action_vocab.rs`、`godot/scripts/creature_animator.gd`、`docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md`（§Turn 25）。

---

## 1. 审计总览与核心结论

对当前 JS 核心动作管线（`src/core/VoxelV3RigKernel.js` + `src/core/creature_motion/**`）全量实建与 30 Hz 轨迹探针显示：**354 件可驱动关节生物中仅 39 件通过（11.0%），315 件触发至少一项严重物理或解剖缺陷（89.0%），累计 1,719 条错误**；12 物种基准抽样（`--sample`）中 **12/12 全部失败（65 条错误）**。

所有缺陷高度集中于 **8 个核心底层根因**，而非 354 件素材逐个返工所能消除——仅需在 Astra 独占核心层落地 **8 处外科补丁（S1–S8）**，再对少数误标 `preset` / `wingBind` 的资产条目补元数据，即可系统性消除绝大部分缺陷；与此同时，原生 **Rust + Godot 4.7** 动作内核（`action_vocab.rs` + `creature_animator.gd`）已完成全部 8 类根因的原生免疫升级并通过 127/127 活动与 45/45 原语双端一致性门禁。

---

## 2. 全目录与 12 物种基准实测数据

### 2.1 全目录 354 件实建关节生物统计（`check-motion-quality.mjs --all`）

| # | 门禁规则 ID | 触发数量 | 占比 / 口径 | 典型极端样本（实测值） | 根因定位 |
|---:|---|---:|---|---|---|
| 1a | `idle_root_float_sink` | **305** | 86.2% (305/354) | `c2_fauna_pond_green_frog` (`24.45 mm`), `c5_fau_wetland_grey_crane` (`18.89 mm`), `c4_wildlife_cattle` (`18.35 mm`) | 承重 `pelvis` 在 `idle` 被写入 `p.y` 呼吸与 `vs * 0.5 * breath` |
| 1b | `idle_leg_jitter_range` | **271** | 76.6% (271/354) | `c2_fauna_tree_sparrow` (`93.60°`), `c2_fauna_pond_green_frog` (`81.59°`), `c2_fauna_bramble_wild_boar` (`40.97°`) | `pelvis` 上下/横向微抖在直腿 IK 奇异点被放大 10–30 倍 |
| 1c | `idle_leg_jitter_velocity` | **258** | 72.9% (258/354) | `c2_fauna_pond_green_frog` (`1035.99°/s`), `c2_fauna_tree_sparrow` (`830.83°/s`), `c2_fauna_bramble_wild_boar` (`448.91°/s`) | 同上：直腿 `sqrt(a^2 - along^2)` 导数趋于无穷引发高频抽搐 |
| 1d | `idle_knee_sign_flip` | **239** | 67.5% (239/354) | `c2_fauna_bramble_wild_boar` (4 膝全翻), `c2_fauna_pond_green_frog` (3 膝翻), `c2_fauna_northern_grey_wolf` (2 膝翻) | `ContactSolve.solveLeg` 在 `first.clamped` 时切换 `-primary` 反向极点 |
| 2a | `knee_whiplash_inversion` | **243** | 68.6% (243/354) | `c2_fauna_bramble_wild_boar` (4 膝), `c2_fauna_pond_green_frog` (4 膝), `c5_fau_wetland_grey_crane` (2 膝) | 支撑相 IK 与摆动相 `GaitLibrary`/`BipedSwing` 弯向符号冲突 |
| 2b | `avian_humanoid_preset_misuse` | **53** | 鸟类/翼足双足 | `c4_wildlife_duck`, `c5_fau_wetland_grey_crane`, `c2_fauna_tree_sparrow`, `c2_fauna_speckled_farm_hen`, `c2_mon_petrifying_crest_cockatrice` | `MotionFit.js` 缺少 `avian` / `digitigrade_biped` 预设，被迫套用 `humanoid` |
| 2c | `elbow_backward_bend` | **19** | 带前臂双足/节肢 | `cfam_ogre_crag_brute` (`+55.77°`), `cfam_goblin_camp_scavenger` (`+55.76°`), `c2_mon_colonial_living_plate_armor` (`+12.0°`) | `VoxelV3RigKernel.js:607` 对 `arm_*_lower` 施加正 `+rx`；`FittedMotion.js:291` 写死 `+0.16` |
| 3 | `preen_dead_wings_or_identical_idle` | **72** | **100% 翼类 (72/72)** | `c5_fau_wetland_grey_crane` (`wingDiff=0°`), `c2_fauna_tree_sparrow` (`wingDiff=0°, head=2.59°`), `c4_wildlife_duck` (`wingDiff=0.05°, head=2.01°`) | `CreatureMotionDriver.js:592-597` `idlePose` 未驱动任何翼骨/喙骨且与 `d.idle === 'preen'` 重合 |
| 4 | `wing_overfold_clip` | **39** | 37 过折 + 2 死翼 | `c5_fau_wetland_grey_crane` (`|rz|=142.09°`), `c2_fauna_tree_sparrow` (`48.70°`); 死翼 `c3_eb_fauna_silver_crest_songbird` (`18.3°`), `c9_pet_nightglow_gold_owl` (`18.3°`) | `CreatureMotionDriver.js:580` 硬编码 `rest[2] = -2.48 rad`（`-142.1°`），无 `wingBind: 'folded'` 区分 |
| 5 | `attack_scale_overflow` | **212** | 161 僵腿冲锋 + 38 钻地 + 溢出 | `c2_fauna_pond_green_frog` (`-60.6% H` 钻地), `c2_pet_emeraldbough_white_ferret` (`-58.4% H`), `cfam_goblin/ogre/wolf/cattle` (`attack_charge` 腿幅 `0.0°`) | `CreatureActions.js:156-168` 写死绝对米制偏移（`-0.11m`/`+0.52m`），且 `attack_charge` 退回 `idle` 基底 |
| 6 | `attack_template_collapse` | **2** | 265 跨类对 + 前摇比 | 265 对跨大类攻击余弦 `>= 0.90`（含 `wolf` vs `spider` `0.944`）；`ogre`/`goblin` 前摇比 **`1.278× < 1.45×`** (`0.46s / 0.36s`) | `CreatureMotionDNA.js:4` 统一默认前摇且无质量缩放与 16 类形态攻击分支 |
| 7 | `heavy_preset_species_mismatch` | **6** | 角/蹄有蹄类 | `c4_wildlife_cattle`, `c2_fauna_plow_water_ox`, `c8_rnch_gentle_plow_draft_ox`, `c7_apex_darkmagnet_armorrhino`, `c9_pet_blackhorn_plate_rhino`, `c4_wildlife_pig` | 牛/犀牛/猪误配 `preset: 'heavy'` 触发 `HeavyStrike.js` 熊掌人立挥拍 |
| 8 | `godot_rust_activity_parity` | **0** | **已通过 (Turn 25)** | Rust `127/127`（`0 Additive` 泄漏），Godot `45/45` 原语 + `25` 族类原语 + `16` 攻击风格 | 已在本次原生升级中彻底清零 |

### 2.2 十二物种基准套件基线（`check-motion-quality.mjs --sample`）

| 物种 `entry.id` | 大类 | 现预设 | 体高 H (m) | 待机腿抖 (°) | 待机速度 (°/s) | 根漂移 (mm) | 肘反折 (°) | 梳羽翼差 (°) | 攻击下沉 (%H) | 冲锋腿幅 (°) | 错误数 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `c2_fauna_northern_grey_wolf` | `canid` | `canid` | 0.960 | 28.20 | 298.20 | 9.82 | - | - | -10.1% | 0.00 | 6 |
| `c2_fauna_mountain_brown_bear` | `ursine` | `plantigrade` | 1.400 | 32.43 | 263.05 | 15.28 | - | - | -7.7% | - | 5 |
| `c5_fau_forest_spotted_deer` | `cervid` | `ungulate` | 1.680 | 34.06 | 263.05 | 13.00 | - | - | -0.8% | 56.08 | 5 |
| `c4_wildlife_cattle` | `bovid_caprine` | `heavy` | 1.380 | 22.50 | 247.70 | 18.35 | - | - | -4.9% | 0.00 | 7 |
| `c2_fauna_bramble_wild_boar` | `suine` | `ungulate` | 0.896 | 40.97 | 448.91 | 12.51 | - | - | -1.4% | 0.00 | 6 |
| `c4_wildlife_duck` | `avian` | `humanoid` | 0.468 | 9.32 | 22.39 | 4.30 | - | 0.05 | -0.9% | - | 5 |
| `c5_fau_wetland_grey_crane` | `avian` | `humanoid` | 1.344 | 33.37 | 190.95 | 18.89 | - | 0.00 | -1.4% | - | 8 |
| `c2_fauna_tree_sparrow` | `avian` | `humanoid` | 0.272 | 93.60 | 830.83 | 14.74 | - | 0.00 | -5.3% | - | 7 |
| `c2_fauna_pond_green_frog` | `amphibian` | `canid` | 0.198 | 81.59 | 1035.99 | 24.45 | - | - | **-60.6%** | - | 6 |
| `cfam_goblin_camp_scavenger` | `humanoid` | `none` | 1.120 | 0.00 | 0.00 | 12.98 | **+55.76** | - | -0.7% | 0.00 | 3 |
| `cfam_ogre_crag_brute` | `brute_colossus` | `none` | 2.575 | 0.00 | 0.00 | 9.91 | **+55.77** | - | -0.4% | 0.00 | 3 |
| `cfam_spider_cave_weaver` | `arachnid` | `none` | 0.645 | 0.00 | 0.00 | 5.49 | - | - | -0.9% | 0.00 | 2 |

> 队列级（`cohort`）额外失败 2 项：`wolf` vs `spider` 攻击余弦 `0.944 >= 0.90`；`ogre` / `goblin` 前摇比 `0.46 / 0.36 = 1.278× < 1.45×`。总计 **12 失败、0 通过、65 条错误**（`parity` 绿灯）。

---

## 3. Astra 核心层外科修复清单（精确到 `file:line`，零排查浪费）

> **所有权说明**：依据 `AGENTS.md` §3，`src/core/**` 归 Astra（`01a277a9` 及其直派席位）独占维护。本清单已将每处根因精确到源码文件、行号、缺陷表达式与可直接落地的替换逻辑，供 Astra 单回合直接执行。

### 补丁 S1：根治 `idle` 承重骨盆抖动与待机腿抽搐（消除 305 漂移 + 271 腿抖 + 258 高速抽搐）
- **文件与精确行号**：
  1. `src/core/VoxelV3RigKernel.js:598-600`
  2. `src/core/creature_motion/CreatureMotionDriver.js:3876-3908` 及 `3928-3931`
- **当前缺陷代码**：
  - `VoxelV3RigKernel.js:598-600`：
    ```js
    if(n.main && archetype!=='wagon'){
      p.y+=vs*(.5*breath+stride*Math.abs(swing)*2+ (clip==='fly'?5*Math.sin(4*t):0));
      r.x=.018*breath-.16*attack;
    ```
  - `CreatureMotionDriver.js:3876-3907`：
    ```js
    const motion = travelling ? 1 : 0.18;
    const wave = sin(beat) * motion;
    ...
    if (bone.main) {
      if (!isFixedRoot) {
        p.y += d.breath * breath;
        p.x += d.lateral * wave;
    ...
    if (bone.body) {
      r.z += d.sway * wave * bone.share;
      r.y += (bone.rear ? -1 : 1) * d.counter * wave * bone.share;
    ```
- **精确外科改法**：
  1. 在 `VoxelV3RigKernel.js:598-600`：仅当 `archetype === 'slime_elemental' || archetype === 'floating_ethereal' || archetype === 'serpentine_aquatic'` 或 `stride > 0 || clip === 'fly' || clip === 'pulse'` 时对 `n.main` 施加 `p.y`；接地待机（`stride === 0 && clip === 'idle'`）保持 `pelvis` 的 `p.y = b.y`、`r.x = 0`，把 `0.025 * breath` 呼吸俯仰移至未承重 `torso` / `chest` 骨。
  2. 在 `CreatureMotionDriver.js:3876`：当 `!travelling && (clip === 'idle' || clip === 'preen' || clip === 'graze' || clip === 'guard' || clip === 'forage')` 且存在腿骨（非 `floating_ethereal`/`aquatic`/`serpentine`）时，令 `motion = 0`（禁止 `0.18` 步频侧摆注入待机 `pelvis`！）；`if (bone.main)` 在接地静立时不写 `p.y += d.breath * breath` 与 `p.x += d.lateral * wave`，而是将呼吸俯仰 `0.028 * breath` 施加到非 `bone.rear`（`torso`/`chest`）上躯骨；对 `bone.rear`（`pelvis`）保持 `r.x = r.y = r.z = 0`。

### 补丁 S2：修复肘部反折 `+55°` 与四足/双足膝盖极性反转（消除 19 肘反折 + 243 膝盖反折 + 239 待机翻号）
- **文件与精确行号**：
  1. `src/core/VoxelV3RigKernel.js:606-610`
  2. `src/core/creature_motion/FittedMotion.js:289-296`
  3. `src/core/creature_motion/ContactSolve.js:132-139` 及 `260-285`
  4. `src/core/creature_motion/CreatureActions.js:130-135`
- **当前缺陷代码**：
  - `VoxelV3RigKernel.js:606-607`：把 `leg_*` 和 `arm_*` 合并到同一分支，`arm_*_lower` 吃到 `stride * Math.max(0, -swing) * 1.18`（正 `+rx` = 肘向后反折最高 `+55.77°`！），且鸟类 `leg_*_lower` 同样吃到正 `+rx`（反人类膝）。
  - `FittedMotion.js:291`：`pose.rotation.arm_R_lower = [.16 - .05 * swing, 0, 0]` 写死正 `+0.16 rad`（`+9.2°` 肘反折）。
  - `ContactSolve.js:275-283`：`if (needsAlternate)` 在 `first.clamped` 时试探 `-primary` 并直接采用，导致膝盖跨帧 180° 甩鞭翻号（`idle_knee_sign_flip` / `knee_whiplash_inversion`）。
  - `CreatureActions.js:133`：`if (b.lower) r.x += .23 * Math.max(0, -step)` 对 `arm_*_lower` 与鸟类腿同样叠加正 `+rx`。
- **精确外科改法**：
  1. `VoxelV3RigKernel.js:606-610` 拆分为 `key.startsWith('arm_')`（`lower` 恒为负 `-Math.abs(...)`，如 `r.x = -stride * (0.35 + 0.55 * Math.max(0, swing))`，确保 `<= 0`）与 `key.startsWith('leg_')`（按 `bendSign = (archetype === 'avian' || archetype === 'winged_drake') ? -1 : 1` 乘入 `lower`）。
  2. `FittedMotion.js:291` 改为 `pose.rotation.arm_R_lower = [-0.24 - 0.08 * Math.abs(swing), 0, 0]`（严格负向屈肘）。
  3. `CreatureActions.js:130-135`：区分 `role === 'arm'`（仅负向屈肘 `<= 0`）与 `role === 'leg'`（按 `b.bendSign` 施加，不再对 `arm_*_lower` 加正 `+0.23`）。
  4. `ContactSolve.js:132-139 & 275-283`：支持 `fit.bendSign` / `c.bendSign`（优先于几何猜测，若为 `avian`/`digitigrade_biped` 则强制 `-1`）；在 `solveLeg` 中 **禁止对已有合法 `bendSign` 的下肢翻转 `-primary`**（宁可微降骨盆或保留限位残差，绝不反折膝盖！）。

### 补丁 S3：新增 `preset: 'avian'` 与 `'digitigrade_biped'` 预设（消除 53 例鸟类误用 `humanoid`）
- **文件与精确行号**：
  1. `src/core/creature_motion/MotionFit.js:3-7` 及 `27-53`
  2. `src/core/creature_motion/BipedSwing.js:1-6` 及 `47-58`
  3. `src/core/creature_motion/FittedMotion.js:178`、`278`、`281`
- **精确外科改法**：
  1. `MotionFit.js:3-7` 在 `supports` 增加 `avian: ['L', 'R']` 与 `digitigrade_biped: ['L', 'R']`，在 `fields` 放行可选 `bendSign` 字段（`-1 | 1`）。
  2. `BipedSwing.js:1-4, 48-53` 接受 `preset === 'humanoid' || preset === 'avian' || preset === 'digitigrade_biped'`，令 `const kneeSign = (fit.preset === 'avian' || fit.preset === 'digitigrade_biped' || fit.bendSign === -1) ? -1 : 1;`，并输出 `const knee = stance ? 0 : kneeSign * amplitude * 1.5 * Math.sin(Math.PI * u);`（同时取消 `avian` 无手臂时的空 `arm_*` 写入，并对人形前臂保持严格负值）。
  3. `FittedMotion.js:178` 区分 `const biped = ['humanoid', 'avian', 'digitigrade_biped'].includes(fit.preset);`（`posture_cycle` 仍只对 `humanoid` 生效）。

### 补丁 S4：实现真实鸟类梳羽 `preen` 并分离 `idle` 与 `fan`（消除 72/72 死翼梳羽）
- **文件与精确行号**：
  1. `src/core/creature_motion/CreatureMotionDriver.js:592-610` 及 `3920-3923`
  2. `src/core/creature_motion/CreatureActions.js:105-113`
- **当前缺陷代码**：`idlePose` 仅对 `head`/`neck` 乘以极窄脉冲 `pulse = ((1+sin)/2)^4`，既不抬翼展羽、也不动喙部，且默认 `d.idle === 'preen'` 的鸟类在 `clip === 'preen'` 与 `clip === 'idle'` 下轨迹完全重叠。
- **精确外科改法**：
  1. 显式 `clip === 'preen'` 时传入独立标志 `activePreen = true`（区别于普通 `idle` 下的微弱待机习惯），采用单侧抬翼微展（如 `wing_L_shoulder/inner/wrist` 抬起 `+0.45..+0.62 rad` + 羽尖高频微颤 `0.12 * sin(4 * beat)`，对侧翼保持收拢）、颈头组合按 `share` 下俯并回转探向抬起翼面（`r.x += 0.44 * share; r.y += side * 0.78 * share; r.z += -side * 0.26 * share`）、`jaw` / `beak_lower` 执行轻柔微啄（`0.12 + 0.16 * abs(sin(4 * beat))`）。
  2. `CreatureActions.js:105-113` 当 `k === 'preen'` 时不把双翼强行锁死在 `(1 - air) * b.rest`（避免把 `idlePose` 刚写入的梳羽翼角覆写归零！）。

### 补丁 S5：新增 `wingBind: 'folded' | 'spread'` 契约消除收翼穿胸（消除 39 例过折与死翼）
- **文件与精确行号**：
  1. `src/core/creature_motion/CreatureMotionDriver.js:579-581`
  2. `src/core/creature_motion/CreatureActions.js:105-113`
  3. `src/core/creature_motion/CreatureMotionDNA.js:2-6`
- **当前缺陷代码**：`CreatureMotionDriver.js:580` 硬编码 `rest: [0.82, -0.15, -2.48, 0.2][fold]`，导致 `wing_L/R_wrist` 在待机被强行折转 `-142.1°`；且 `wing_bind` 已收拢的雕塑叠折后直接穿插躯干。
- **精确外科改法**：
  1. 在 `CreatureMotionDNA.js` 放行 `wingBind: 'spread' | 'folded'`（可选，缺省可通过 `wing_*_wrist` 绑定态横展比自动推断：若 `|pivot_x| < 0.25 * H` 判定为已折翼 `folded`）。
  2. `CreatureActions.js:105-113`：对 `wingBind === 'folded'`，地面待机 `rest = [0.06, 0.0, -0.22, 0.04]`（`|rz| <= 15°`，严格满足 `<= 45°`），飞行 `air > 0` 时正向展开翼肩与腕部（`fly_flap` 范围 `>= 40°`）；对 `wingBind === 'spread'`，将腕部地面收折上限收紧至 `[-0.72, 0.72]`（`<= 41°`）并辅以肩部后掠 `r.y`，严禁 `-2.48 rad` 穿胸硬折。

### 补丁 S6：体格归一化攻击位移 + 激活 `attack_charge` 真实奔跑腿部（消除 212 例钻地与僵腿冲锋）
- **文件与精确行号**：
  1. `src/core/creature_motion/CreatureActions.js:87-99` 及 `148-169`
- **当前缺陷代码**：
  - `CreatureActions.js:98`：`return this.travel ? 'walk' : this.extended ? 'idle' : key;` —— `attack_charge` 被归入 `this.extended`，导致基底走 `'idle'`，161 件生物冲锋时四条腿 `0.0°` 僵直滑行！
  - `CreatureActions.js:156-168`：`attack_pounce` 写死 `p.y += 0.44 * f - 0.11 * load`（0.198 m 绿蛙下沉 `-60.6% H` 钻入地下！），`attack_charge` 写死 `p.z += 0.52 * f - 0.17 * load`，`sleep` 写死 `p.y -= 0.08`，`death` 写死 `p.y -= 0.20`。
- **精确外科改法**：
  1. 在 `ActionPose.sample` 中令 `const chargeTravel = key === 'attack_charge';`，返回 `chargeTravel ? 'run' : this.travel ? 'walk' : this.extended ? 'idle' : key;`（冲锋立即获得真实奔跑腿部驱动 `>= 35°`！）。
  2. 将 `heightM = bounds.max.y - bounds.min.y` 与 `lengthM = bounds.max.z - bounds.min.z` 传入 `ActionPose.apply`，把所有硬编码米制偏移改为体格比例：`p.y` 下沉严格限幅 `>= -0.14 * heightM`（`sleep`/`death` 限幅 `>= -0.20 * heightM`），`p.z` 突进按 `lungeFrac * lengthM` 计算（不超过 `0.55 * lengthM`）。

### 补丁 S7：接入质量节奏缩放 `massScale` 与 16 类 `AttackStyle` 形态攻击分支（消除 265 跨类模板坍缩与 `ogre`/`goblin` 前摇同速）
- **文件与精确行号**：
  1. `src/core/creature_motion/CreatureMotionDNA.js:2-39`
  2. `src/core/creature_motion/CreatureActions.js:101-172`
- **精确外科改法**：
  1. 在 `CreatureMotionDNA.js` 依据骨架实测尺寸计算 `massScale = clamp((H * L)^0.28, 0.5, 2.2)`，当条目未显式覆写时自动按 `massScale` 缩放 `windup` / `strike` / `recovery` / `breathHz`（使食人魔前摇自动落在 `0.78–0.94 s`，哥布林 `0.24–0.32 s`，比值 `>= 2.5× >> 1.45×`）。
  2. 在 `CreatureActions.js` 对齐 `rust/seed_core/src/action_vocab.rs` 的 16 类 `AttackStyle`（`antler_gore`、`horn_butt`、`hoof_kick`、`bear_maul`、`canid_lunge_bite`、`feline_pounce_rake`、`tusk_gore`、`beak_peck_spur`、`raptor_talon_dive`、`spider_fang_stab`、`tongue_snap`、`slime_body_slam`、`tail_whip`、`club_overhead`、`nimble_stab`、`shield_bash`），按 `dna.attackStyle` 派发不同躯干/头颈/四肢/翼尾攻击轨迹，保证跨大类余弦相似度 `< 0.90`。

### 补丁 S8：拦截有角/有蹄物种误用 `HeavyStrike`（消除 6 例牛/犀牛/猪熊掌挥拍）
- **文件与精确行号**：
  1. `src/core/creature_motion/FittedMotion.js:276` 及 `299-304`
  2. `src/core/creature_motion/HeavyStrike.js:11-16`
  3. 对应 6 处资产条目元数据（后续独立资产包批处理）：`c4_wildlife_cattle`、`c2_fauna_plow_water_ox`、`c8_rnch_gentle_plow_draft_ox`、`c7_apex_darkmagnet_armorrhino`、`c9_pet_blackhorn_plate_rhino`、`c4_wildlife_pig` 将 `motionFit.preset` 由 `'heavy'` 迁为 `'ungulate'`（攻击风格赋 `horn_butt` / `tusk_gore`）。
- **精确外科改法**：在 `FittedMotion.js:276` 增加守卫，仅当 `fit.preset === 'heavy'` 且 `dna.attackStyle === 'bear_maul'`（或非 `horn_butt`/`antler_gore`/`tusk_gore`）时调用 `sampleHeavyStrike`；否则走冲顶/角顶曲线。

---

## 4. Turn 25 原生 Rust + Godot 引擎与门禁升级实证

本次在同一工作树内已完成原生仿真内核、Godot 4.7 动画器、CI 自动化门禁与 Skill 11 规范的同步落地，所有 8 项缺陷在原生路径已彻底解决并经自动化测试锁死：

1. **Rust `seed_core` (`rust/seed_core/src/action_vocab.rs` + `tests/action_eye_and_outfit_test.rs`)**：
   - **127/127 `ActivityMatrix` 活动确定性解析**：全部 49 族 127 种生态活动映射到规范原语与精确语义通道，**0 项漏入通用 `ActionChannel::Additive`**。
   - **智力分级 1:1 对齐**：修复 `family_intelligence_tier()` 漂移，`bandit -> High`，`troll`/`catfolk`/`goatman`/`minotaur`/`satyr -> Medium`，`chicken`/`duck`/`sparrow`/`sheep`/`pig`/`cattle`/`frog`/`giant_bat`/`giant_rat -> Low`，显式排除 `dragonfly -> Instinct`，并消除 `cattle` 命中 `cat` 等短词子串误判。
   - **17 大类 + 16 形态攻击 + 25 族类生活原语**：新增 `CreatureClade`（17 变体）、`AttackStyle`（16 变体）、`CladeProfile`、`compute_mass_scale`（`(H * L)^0.28` 夹紧 `[0.5, 2.2]`）与解剖/智力双门控（例如牛拒绝 `attack_bear_maul` 并回退 `attack_horn_butt`、狼拒绝 `preen` 报 `UnsupportedAnatomy("wings")`）。
2. **Godot 4.7 (`godot/scripts/creature_animator.gd` + `tests/wp_eye_action_outfit_check.gd`)**：
   - 全动态骨架发现替代 16 骨硬编码缓存（覆盖 `pelvis/torso/chest/spine_0..N/segment_0..N/neck_0..N/head/jaw/beak_lower/ear_L/R/arm_*/leg_*` 含 `FL/FR/BL/BR` 与节肢 `1..4`/四段翼/尾/核/壳）。
   - `bind_target()` 自动由 Rest 骨架与原型推断每条腿的 `bend_sign`（人膝 `+X`、鸟踝 `-X`、肘恒 `-X`），接地 `idle` 腿部摆幅 `0.0° <= 2.0°`、呼吸严格落在未承重上躯。
   - 独立真实鸟类 `preen`（非对称抬翼 + 颈头下转回探 + 喙微啄，彻底区分 `fan` 与 `idle`），显式实现全部 **45** 项 `ActivityMatrix` 原语（补齐 `check/chew/hang/ruminate/scratch/unload/wake/weave/yield`）、**25** 项族类生活原语与 **16** 种形态攻击（`attack_charge` 驱动真实跑腿），**0 通用回退泄漏**。
3. **自动化动作质量门禁 (`scripts/engineering/check-motion-quality.mjs`)**：
   - `--self-check` 通过全套合成正/反夹具（覆盖全部 8 大规则族）与双端一致性检查。
   - `--parity-only` 静态解析 `ActivityMatrix.js`、`action_vocab.rs`、`creature_animator.gd`，实测 **Rust 127/127（0 Additive 泄漏）+ Godot 45/45 原语 + 25 族类原语 + 16 攻击风格** 全绿灯。
