# 生物与骨骼制作与验收

`creatures_fauna_and_pets` 以 1.80 m 人像为尺。新版另读 [04 连续解剖](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md)、[11 动作与 49 族矩阵](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)、[12 可穿戴装备](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) 与 [17 族群与变体](17_CREATURE_FAMILIES_AND_VARIANTS.md)。格距上限 0.025，colossal_megafauna 0.036 m。实际 X×Y×Z 至少 16×22×20 格。可见基色 ≥12 种，LOD0 ≤360,000 顶点、≤36 次绘制。高 ≥0.08 m，最长边 ≤25 m。四足鹿含角高 1.792 m，巨龙翼展 8.672 m。

参照 `src/core/VoxelV3Anatomy.js` 与 `VoxelV3RigKernel.js`。先以 +Z 为正面排布绑定姿态。bone(name,parent,origin,dims,anchor,sculpt) 的 origin 是全身统一格坐标，anchor 是局部画布格坐标。内核计算 pivotLocal 米制父级偏移。每个非根节点有独立连通表面，面接触父节点。不可对 LOD0 二次降采样。

| archetype | 对应运动类型 | 最少节点含根 | 第五槽 |
|---|---|---:|---|
| `quadruped` | `quadruped` | 16 | `graze` |
| `biped` | `biped` | 12 | `roar` |
| `winged_drake` | `avian_winged` | 18 | `fly` |
| `avian` | `avian_winged` | 10 | `fly` |
| `serpentine_aquatic` | `aquatic` | 7 | `swim`（保留全部旧鱼类，严禁重定向） |
| `serpentine`（Turn 22 新增） | `serpentine` | 7 | `special`（节拍 3；连续轴链及实动末端） |
| `arachnid` | `crustacean_arachnid` | 18 | `scuttle` |
| `slime_elemental` | `floating_ethereal` | 3 | `pulse`（保留既有已验条目） |
| `floating_ethereal`（Turn 22 新增） | `floating_ethereal` | 3 | `special`（节拍 4；核与附体反相蓄放） |
| `wagon` | `wagon` | 5 | `roll` |

> **Turn 22 独立骨架与五槽约束**：`serpentine` 须含 `root` 起至少 7 个有效树节点、连续轴链（≥3 节且 ≥2 节可转）及实动末端，第五槽为字面键 `special`（与 `attack` 分离；`coil` 仍为有链才可用的习性叠层），`rooted: true` / `fixedRoot` 永久禁止位移（`walk`/`run` 为原位警戒节奏，不授 `swim`、移动或技能，且 `bindMotion` 不得剥离）。`floating_ethereal` 至少含 `root`、浮核与 1 个独立从属活动节点，第五槽为字面键 `special`，**禁止把旧包装 `pulse` 扩成任意许可**。`serpentine_aquatic` 保持映射 `aquatic` 不变。不得把 11 骨双足仅改标签即报 `floating_ethereal`，亦不得改族谱让 `harpy` 基础形接受 `biped`。原句柄与 `bindMotion` 克隆共用采样，缺活动骨、非有限值（回滚）、空第五槽、同 `idle`、假骨或越限均拒收；`FamilyVisuals` 严格核对运动类型，识别新 profile 不自动启包。

用 `pelvis`、`torso`、`neck_0`、`head`、`jaw`、`ear_L`/`ear_R`、`leg_FL_upper`/`lower`、`tail_0`/`1`/`2` 等标准名。旧准入保留 `inner` 与 `outer`，新作禁止双折板翼，按四段链和兼容挂点交付。关节限位一律使用 `limits`（旧 `jointLimits` 仅作带诊断兼容，冲突取更紧交集）；`OralSculpt` 的 `upper`/`lower` 必须作为回调传给 `draw.loft`，禁止反向调用。传入可选 `solve(node, t, clip, params)` 定制关节（首参为单骨节点，禁改 `root` 位移或替换标准 31 动作）。实测 `idle`、`walk`、`run`、`attack`、特技在 0.13 和 0.74 秒的有限增量，并和同一时间待机比对。`headLook` 使用 `yaw`、`pitch` 弧度。检查头转时角跟随，跑动时四足交错，飞行时翼端滞后。

fur 顺躯干排斑点，scale 强调脊线，feather 沿翼肋分区。图 4 的小网格和图 6 的悬空条同样会破坏肢端与翼膜。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, (id, ctx) => ungulateOrDrake(id, ctx, false), .016, [45, 112, 115])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c7_apex_frostwing_icedrake --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c10_amb_forest_sika_deer --strict-v3
npm run eng:packs
```

- `c7_apex_frostwing_icedrake` 实测 8.672×2.784×8.256 m，271×87×258 格。
- `c10_amb_forest_sika_deer` 实测 0.72×1.792×1.84 m，45×112×115 格。

<a id="v31"></a>
## V3.1 群体实例与接地

[creature](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 群体优化目标为 LOD0 85000 顶点、20 批，LOD1 30000 顶点、16 批。优先减远景碎斑和内层毛束，保留四肢之间的负形、头颈比例、尾端和翼缘。与 1.80 m 人像并排，从侧面和正面确认种属、幼成年比例与重心。拒收等粗筒状躯干、悬肢和看不出肩胯的方块。高 <0.08 m、最长边 >25 m 记 P1。

陆栖绑定姿态以足底或腹底 y=0 为准，整体最低点误差 ≤0.001 m，各下肢足底距最低点 ≤0.025 m。有独立蹄、足、爪时量末端，缺少独立足部时才量下肢末节。游泳型按水线和轨迹单验。父子体素须在统一绑定坐标重合或六邻接，枢轴与所有采样分量有限。逐骨检查转轴穿过关节接面。缺骨、脱节、静止或复制待机的动作记 P0。对 idle、walk、run、attack、special 在两时刻采样，再慢放完整周期，核对支撑脚不滑、换步不穿地、翼膜不断裂。

以上两时刻只做旧五态冒烟测试。生产件继续走 [04 解剖](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 的多层承接、受约束 `condyle` 与口腔回调检查，以及 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 的 Turn 21 词典（`CreatureVocabulary`）、49 族矩阵（`ActivityMatrix`）、`BodyBindings` 绑定检查（拒绝空骨、断链、伪挂点与单骨双用）、真实第五槽与完整周期复验。

- **交付与审片口径（AGENTS §1.1 / §1.4 与 Turn 22 §1.1）**：所有新模块保持零冲突独立文件且禁止顶层同步调用 `build()`。Turn 21 二审已解除生物专项核查、制作与返工前置锁（优先按冻结 337 快照处理 18 件失败与 8 件旧限位迁移，新件采用最新 **35** 件独立宿主清单，不沿用历史 52），**本文件不执行任何实际派发**；`pack_fauna_creature_families_expansion` 继续保持 `enabled: false` 与 `expansionPackApproved: false` 直至全量 38 件 / 920 次双档重审通过。视觉复核（多角度、口内逆光、动作慢放）由云端素材会话在打包最终单一整合 ZIP 前通过离线出图 + 识图完成并直接修复；本地不跑 Playwright / Hydrogen 视觉看图，仅按真实 `packId` / `entry.id` 执行确定性门禁（`check-voxel-v3-admission.mjs`、`check-creature-actions.mjs`、`eng:packs`）。
