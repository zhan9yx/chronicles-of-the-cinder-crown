# 14 · 缩微地貌转 1:1 世界生成，与旗帆布料分档复审

> **日期**：2026-12-18 · **基线**：`befe693d` · **来源批注**：`batch_20261218_04`（`ann_mxsqi32h_eijji`、`ann_mxsqfkjz_0ui2l`，均为 P0，均在 `pack_c2_maritime_vessels_islands`）
> **状态**：两条都落在 Delay 5 冻结类（`biome_wonder`、`vessel` 和大布料）。本文只做取证和方案。按 AGENTS.md「先单件多方案出样、用户拍板再批量推进」铁律，先在单件上出 3–4 套样，用户选定后再解冻批量。
> **所有权**：`rust/seed_core/**`、`src/core/**`、`src/content/packs/**` 的改动均属 Astra 或 Session 2 席位。本文给出的是 §2.3 接口拓展提案，不直接改核心。

---

## A. 缩微沙盘 → *The Seed* 1:1 程序化地貌配方

### A1. 取证：目录里的地貌类条目全部是 1–9 m 的沙盘

| 指标 | 实测（`readDescriptor` 全量读 `entry.bounds`） |
|---|---|
| `biome_wonder` 条目数 | **223**（Delay 5 表记 219，差 4 件，需逐 ID 对表后更新冻结表） |
| 水平跨度 | 最小 1.21 m · P25 2.91 m · **中位 3.99 m** · P75 5.47 m · P90 6.16 m · 最大 8.80 m；**超过 10 m 的 0 件** |
| 体素尺寸 | 0.022–0.048 m（微体素；主流 0.032–0.038） |
| 声明世界尺度的字段 | **0 件**。只有 `iconRecipe`（223）、`ecosystemBiome`（6）、`worldEventStageMeta`（1）；没有 `worldScale`、`footprint` 或任何配方字段 |

按包分布（中位跨度）：`c10_underdark_fungi_and_crystals` 32（2.01 m）· `c8_random_biome_landmarks` 24（6.35 m）· `c1_biomes_surface_wonders` 20（5.76 m）· `c10_coastal_saltmarsh_and_reefs` 20（4.14 m）· `c9_rare_encounter_clue_sites` 20（2.91 m）· `c7_deepwell_biomes_and_living_npcs` 18（3.01 m）· `c10_desert_oasis_and_volcanic_landforms` 16（4.59 m）· `c10_alpine_snow_and_highland_flora` 14（4.52 m）· `c10_ancient_ruins_and_shrines` 14（3.91 m）· `c1_subterranean_six_strata` 12（5.80 m）· `c6_labyrinth_floors_and_ff_crystals` 9（4.08 m）· **`c2_maritime_vessels_islands` 8（5.68 m）** · `c8_deepwell_boss_arenas_and_relics` 6 · `c11_mh_ecosystem_mid_tier_beasts` 6 · 其余 4 个包各 1 件。

海事包里的 8 件全部是 0.040 m 体素上约 5.6–6.0 m × 4.8–5.2 m 的“海面托盘”。它们共用 `sculptOceanPlatform` 和 `finalizeSubmergedV3(…, ISLAND_Y_OFFSET = -1.20)`：`whitegull_freshwater_cove`、`astral_basalt_pillar_atoll`、`spice_caldera_lagoon`、`frost_drift_ice_seal_skerries`、`sunken_treasure_galleon_shoal`、`humpback_whale_spout_pod`、`free_league_floating_bazaar`、`black_sail_razor_reef`。

### A2. 为什么在展馆里看起来是缩微模型

以 `c2_sea_island_whitegull_freshwater_cove`（`mastercraftPart1.js:238`）为例，148×122×144 格，0.040 m：

1. **全岛约 5.6 m × 5.4 m**，新月海滩约 100 格（4 m），北侧崖台约 2 m 高。真实的岛湾至少 150–400 m。
2. **同一件里各部件比例不一致**：三棵棕榈干高 29–36 格，即 1.16–1.44 m（真实 15–20 m，约 1:12–1:15），海鸥 3×5 格约 0.12–0.20 m（真实翼展约 1.2 m，约 1:8），旗杆 36 格约 1.4 m（`:296-297`）。人眼会按“一棵树、一只鸟”的熟悉尺寸去推算整体，于是读出“桌面沙盘”。
3. **展馆把它当普通展品摆放**：画廊放了 1.75 m 人体比例尺（`scaleRefGroup`），相机按 `radius × 2.55` 自动取景，海面托盘有明显的切边。三者叠加，就是在告诉用户“这是一件 5 m 的道具”。
4. **体素预算决定了不可能直接放大**：同样 0.040 m 精度做 300 m 的岛，单件需要约 7500² 列，不可行。地貌必须走地形分辨率加程序化生成，微体素只留给岛上的道具和标志物。

### A3. 世界端现状

`rust/seed_core/src/world_gen.rs`（336 行）目前只有 6 类 `BiomeKind`（Meadow、Forest、Highlands、Riverbank、MegacityTerrace、Ashlands），`sample_height` 是城区台地加格点噪声，`generate_chunk_voxels` 按列填石、表层材质和水。**没有任何“地貌特征”层**：没有配方、没有落点规则，也没有局部高度和材质叠加。`SeedWorldGenNode`（`rust/seed_gdext/src/world_gen_node.rs`）向 Godot 暴露的是 `sample_height`、`sample_biome`、`get_chunk_summary_json`，`godot/scripts/chunk_mesh_builder.gd` 负责出网格。

### A4. 方案：`LandformRecipe` 纯数据配方 + `world_gen.rs` 特征层（接口拓展提案，交 Astra）

**A4.1 数据（离线资产工厂产出，只有数据，不含几何）**

```text
LandformRecipe {
  id, previewAssetId,              // 对应展馆里的缩微件，如 c2_sea_island_whitegull_freshwater_cove
  host: BiomeKind | NewBiomeKind,  // 需新增 Coast / Reef / Caldera / Karst / Glacier / Underdark… 由 Astra 定
  footprintM: [min, max],          // 1:1 世界尺寸范围，例如白鸥湾 [180, 320]
  stamps: [ {op, shape, params, material} ],  // 椭圆台地、新月滩、阶梯崖、锥、柱簇、沟槽、池；按序叠加高度差和材质
  water:  { seaLevel, pools: [...], falls: [...] },  // 泉池高程、瀑布路径（交给现有 hydro / fluid 管线）
  scatter: [ {floraId|faunaId|atomicId, densityPerM2, slope, band} ], // 1:1 植被与动物、原子道具实例，不写进地形体素
  anchors: [ {atomicId, at, facing} ],      // 例如顶部航标石堆旗；锚点挂可交互原子件
  placement: { biomeMask, coastDistM, minSpacingM, rarityPerRegion, slopeMax },
}
```

- 配方 ID 与展馆缩微件一一绑定。展馆继续用缩微件做**预览与图鉴**，世界只吃配方。
- `scatter` 中的植被直接引用 1:1 的 `flora` 条目（同在 Delay 5，解冻后一并处理），避免把树“画进”地形。

**A4.2 Rust：`world_gen.rs` 三段式**

1. **底形**：保留现有 `sample_height` 和 `sample_biome`，作为特征层的输入。
2. **落点**：每个 region 用 `region_boundary_hook().region_seed` 确定性挑选候选特征，按 `placement` 过滤，并写入 region 级特征表。落点只依赖 `world_seed` 和 region 坐标，联机各端结果一致。
3. **印章求值**：`generate_chunk_voxels` 对每列查询与本 chunk AABB 相交的特征，把 `stamps` 按 SDF 求值，得到高度差、材质覆盖和水体填充。求值是世界坐标的纯函数，相邻 chunk 接缝天然一致。`scatter` 在地形之后单独产出实例列表，由 Godot 侧 MultiMesh 渲染，不进体素。

建议门禁（由 Astra 落到 `scripts/engineering/**`）：同种子哈希一致；跨 chunk 接缝高度差为 0；`footprintM` 落在范围内；可行走坡度占比；223 件分类全覆盖（见 A5）。

**A4.3 Godot**：`SeedWorldGenNode` 新增 `get_chunk_features_json(cx, cz)`，并加一个调试叠加层显示特征轮廓。另做一个 `LandformPreview.tscn`，以人物视角在 1:1 配方上走一圈，作为 A6 原型的验收场景。

### A5. 223 件的初步分流（逐件核对后定稿）

| 去向 | 包（件数） | 说明 |
|---|---|---|
| **转 1:1 地貌配方** | `c1_biomes_surface_wonders`(20) · `c2` 海岛 4 + 礁 1 · `c10_alpine…`(14) · `c10_coastal…`(20) · `c10_desert_oasis…`(16) · `c8_random_biome_landmarks`(24，多数) · `c1_subterranean_six_strata`(12，地下配方) · `c7_deepwell_biomes…`(18) · `c10_underdark…`(32) · `c6_labyrinth_floors…`(9) | 地形主体走配方，岛上标志物保留为 1:1 原子件 |
| **保留为 1:1 建筑级场景件** | `c10_ancient_ruins_and_shrines`(14) · `c8_deepwell_boss_arenas…`(6) · `c9_rare_encounter_clue_sites`(20) · `c8_warfront…`(1) · 文化包 3 件 | 本身是建筑或场地，应按建筑尺度重做或放大，并挂到配方锚点 |
| **转刷新组合（spawn composition）** | `c2` 鲸群、浮动集市、沉船浅滩（沉船件 + 浅滩配方）· `c11_mh_ecosystem…`(6) | 主体是动物群、船队或事件，地形只是托盘 |

### A6. 单件出样（白鸥淡水湾），用户拍板后再批量

| 样 | 做法 | 看点 |
|---|---|---|
| A-1 纯配方 | 印章 + 水体 + 1:1 植被散布，不保留手工体素 | 尺度最真实，细节取决于印章库 |
| A-2 配方 + 手工主角件 | 地形走配方；泉池瀑布、航标石堆按 1:1 微体素手工件挂在锚点 | 远看自然，近看有设计感（推荐） |
| A-3 配方 + 缩微件当图鉴或小地图 | 世界只走配方；缩微件只在图鉴、地图标记、展馆中出现 | 风格统一，缩微件转为 UI 资产 |

### A7. 展馆标注（`src/dev/**`，前端席位可做，不碰包数据）

- `biome_wonder` 条目加徽标「缩微预览 1:N」，N = `footprintM` 中值 ÷ 预览跨度。配方未落地前显示「缩微预览 · 世界尺寸待定」。
- 这类条目默认隐藏 1.75 m 人体比例尺，或换成按 1:N 缩放的人形，并在检查器增加一行「世界尺寸」。
- 增加筛选片「缩微地貌」。条目详情链接到对应配方 ID，以及 *The Seed* 的 `LandformPreview`。

---

## B. 旗帆重叠取证与多重量布料方案

### B1. 取证：目标船上两套帆和旗叠在一起

`c2_sea_vessel_ironthorn_icebreaker_longship`（`mastercraftPart1.js:1550`，0.032 m，84×142×184 格）：

| 部件 | 旧体素布（`drape()`） | 新布料面片（`clothParts`） | 同色重合 / 贴近 / 摆动触碰* |
|---|---|---|---|
| 主帆 | `:1606` 52×46 格（1.66 m × 1.47 m），红白竖条，帆腹 `sin·9 + sin·2` 最深约 11 格（0.35 m） | `[0, 1.624, 0.16]`，1.60 × 1.42 m，顶边固定，摆幅 0.13 | **0.37** / 0.53 / 0.95 |
| 桅顶三角旗 | `:1624` 18×7 格（0.58 m × 0.22 m） | `[0, 2.718, -0.386]`，0.58 × 0.20 m，左边固定，摆幅 0.16 | **1.00** / 1.00 / 1.00 |

\* 指标来自 `scripts/showcase/audit-cloth-overlap.mjs`：面片按 9×9 取样，沿法向两侧发射线检测本件不透明体素网格。**同色重合**＝面片 ±2.5 体素内命中、且颜色与面片 `tint` 同色相（扣除烘焙 AO）的比例，即画了一份同样的体素旗或帆；**贴近**＝±2.5 体素内有任何实体；**摆动触碰**＝实体比该面片摆幅还近，摆动时会穿模。三角旗逐格重合，同色重合为 1.00。主帆是红白竖条，面片只染红色，所以同色重合约占一半（0.37）。

同包其他船：`morningstar_royal_square_brig` 四面横帆同色重合 0.38–0.80；`greyharbor_lateen_caravel` 主帆 0.30；`emeraldbough_heartwood_trimaran` 主帆 0.42。三船都是“体素鼓帆 + 平面面片”的重复。

**全库统计**（2,759 件逐件构建，证据见 `14_evidence/cloth_overlap_audit.json`）：

| 判定 | 件数 | 布料面片数 | 含义 |
|---|---:|---:|---|
| 带 `clothParts` 的资产 | **442** | 2,023 | 其中 26 件在动件绑定阶段报错、无法转换，未纳入测量（见 `docs/review_annotations/showcase_pack_load_20261218.md` §4） |
| **重复体素布**（同色重合 ≥ 0.2） | **105** | **175** | 同一处既画了体素旗帆，又挂了面片，正是“新旧旗打架” |
| 贴着其他实体（±2.5 体素内） | 256 | 802 | 面片铺在墙、屋面或框架上，摆动时会穿进去 |
| 摆幅大于净距 | 48 | 84 | 离实体比摆幅近，阵风时触碰 |
| 无问题 | — | 962 | — |

重复体素布按类别：建筑 81/318、巨构 9/47、**船只 13/22**、家具 1/25、地貌 1/2；分布在 35 个包，最多的是 `c7_homeland_micro_villages_b`（10）、`c6_guild_and_frontier_halls`（9）、`c1_buildings_rural_massing`（8）、`c9_world_event_and_estate_blueprints`（8）、`c11_carriages_ships_and_airships`（6）。175 片中 155 片顶边固定（挂旗、帆），20 片左边固定（三角旗）。同色重合为 1.00 的完全复制有 10 片。

抽样（位置为资产局部坐标，单位 m）：

| 资产 | 面片 | 尺寸 | 位置 | 同色重合 |
|---|---|---|---|---:|
| `c5_rur_orchard_cider_press_barn` | #0 顶边 | 0.56 × 1.48 | [-3.90, 2.10, 3.20] | 1.00 |
| `c1_civic_dawn_crown_twin_belfry_sanctuary` | #0 顶边 | 0.75 × 2.20 | [-5.81, 8.50, 5.63] | 1.00 |
| `c2_sea_vessel_ironthorn_icebreaker_longship` | #1 左边 | 0.58 × 0.20 | [0, 2.72, -0.39] | 1.00 |
| `c11_veh_oceangoing_threemast_galleon` | #0 顶边 | 1.46 × 1.28 | [0, 1.81, -0.24] | 0.81 |
| `c10_cst_brine_lift_windwheel` | #1 左边 | 1.04 × 0.38 | [-0.70, 4.16, -0.93] | 0.42 |
| `c8_str_flatbread_soup_stall` | #1 顶边 | 0.64 × 0.22 | [0.60, 1.74, 0.78] | 0.32 |

复现：`node scripts/showcase/audit-cloth-overlap.mjs --pack <packId> --out <file>`（全库约 20 分钟，只读，不改素材）。

### B2. 为什么统一布料容易穿模、也分不出轻重

`KineticAndWaterDriver.sheet()` 与 `SpecialMaterialChannels` 的 `cloth()` 着色器：

1. **几何**：每片布都是 `PlaneGeometry(1,1,10,12)` 实例，按 `size` 缩放。**零厚度**，双面渲染，`castShadow=false`。1.6 m 主帆和 0.58 m 小旗用的是同一套 10×12 细分。
2. **运动**：顶点着色器里 `p.z += amplitude · uWindScale · w² · (sin(t·3.1 + …) + detail)`，按固定边距离的平方放大。整体只是正弦位移，**没有质量、拉伸或弯曲硬度，没有重力下垂，也没有碰撞**。
3. **结果**：0.13 m 的摆幅作用在 1.42 m 主帆的自由边上，会直接扫过桅杆和帆桁（布料不知道桅杆存在）。帆和旗只差一个 `amplitude` 数字，粗帆布和细旗看起来没有区别。再叠上 B1 的旧体素布，就出现“新旧旗打架”。
4. ***The Seed* 已有基础**：`rust/seed_core/src/cloth.rs` 是确定性 XPBD，已有 `thickness_m`、拉伸和弯曲 `compliance`、湿重、冻硬，以及 `ClothCollider::Capsule/Sphere/EquipmentSdfBox` 碰撞，另有近场 XPBD 与远场 `FarBoneWind` 两档，`godot/scripts/cloth_rig.gd` 是对应的 GPU 版本。但 `ClothSoftZone` 只有穿戴类的 `cape/cloak/skirt/ribbon/scarf`，`flag()` 基准借用 `Ribbon`。**没有道具和船帆分区，也没有桅杆或帆桁碰撞体的绑定协议**。

### B3. 一条规则先行：每处帆或旗只能有一个来源

不论最终选哪套方案，都先立规则并加门禁：同一处布料只能由**体素**或 **`clothParts`** 其中之一提供。`clothParts` 增加 `replacesVoxel: true`，构建器据此跳过对应的 `drape()`；门禁沿用 `audit-cloth-overlap.mjs`：同色重合 ≥ 0.2 判为重复；贴近和摆动触碰另列为净距问题。颜色判定是启发式，与周边木作同色的帆布可能误报，删除前须人工确认。门禁逻辑归 Astra 并入 `scripts/engineering/**`。

### B4. 四套候选（在目标船上并排出样，用户拍板后解冻 Delay 5）

| 样 | 名称 | 做法 | 优点 | 代价和风险 |
|---|---|---|---|---|
| **B-1** | 体素阶梯布（全静态） | 删掉 `clothParts`，只保留 `drape()` 体素帆和旗。可选：给体素帆网格按行加极小的摆动（≤ 1 体素），保持方块边缘 | 与微体素风格完全一致，零穿模，零额外开销 | 不够灵动；旗几乎不动 |
| **B-2** | 单一来源分档着色器布 | 删掉重叠的体素布，只留面片。`clothParts` 增加 `weightClass: canvas \| linen \| silk \| pennant`，按档决定摆幅、频率、细分、厚度（外壳挤出 1–2 体素加封边）和下垂。离线算桅杆净距：面片与桅杆或帆桁的间距 ≥ 最大位移 + 杆半径，不够就自动压低摆幅 | 改动小，展馆直接可看，轻重有区别 | 仍是着色器假动，不能真正防撞，只能靠净距兜底 |
| **B-3** | *The Seed* XPBD 多重量布 | `cloth.rs` 新增道具分区 `Sail / Pennant / Banner`，以及材质预设（粗帆布：高质量、弯曲硬、拉伸近零、厚度约 6–10 mm；亚麻：中档；丝或小旗：轻、软、易飘）。桅杆和帆桁导出为 `Capsule` 碰撞体，固定点沿帆桁（顶边）或桅杆（左边）。近场走 XPBD，远场走 `FarBoneWind`；展馆用现有着色器作远场近似。渲染时顶点吸附到体素格，保持方块感 | 真防撞、真下垂、湿重和冻硬现成，联机确定性 | 需要 Astra 扩接口（分区、碰撞绑定、存档字段）；展馆和 Godot 两端要对齐 |
| **B-4** | 硬帆 + 软小旗（混合，推荐） | 重帆（横帆、三角帆、主帆）做成**刚性鼓帆**：2–3 个预烘焙体素形态（收、半张、满张），按风力切换或插值，帆腹由形态决定，不做逐顶点模拟。只有轻的三角旗、旗帜、彩带走布料（B-2 或 B-3）。帆与桅杆是刚性关系，天然不穿 | 符合真实观感：重帆受风后基本是稳定的鼓腹，细旗才猎猎作响；性能好；与体素风格一致 | 帆形态需要美术逐船做 2–3 档；收帆动画要过渡 |

**出样要求**：同一艘破冰长船，同机位、同风速（无风、阵风两段，对应审阅队列的 `calm`、`gust`），四套并排或按 URL 参数切换（例如 `asset-viewer.html?asset=c2_sea_vessel_ironthorn_icebreaker_longship&clothScheme=b4`）。每套交侧视、俯视和桅顶近景三张图，并附桅杆净距的实测值。

**推荐顺序**：B-4 作为船只默认（重帆刚性、小旗软）；B-3 作为 *The Seed* 近场的长期方向，只用于小旗和旗帜；B-2 只作展馆过渡；B-1 保底。

### B5. 解冻前置清单

1. 用户在四套样里选定（可按船型、旗型组合选择）。
2. Astra 评审接口提案：`clothParts.weightClass` 和 `replacesVoxel`、`cloth.rs` 道具分区、桅杆碰撞体绑定，以及单人和联机的存档影响。
3. 重叠门禁上线后，按 `14_evidence/cloth_overlap_audit.json` 的重复清单批量去重（`src/content/packs/**` 由 Session 2 席位执行，不在本机直接改）。
4. 再解冻 `vessel`（41）和“含大布料的建筑道具”，与 `garment`（287）的布料档一起收口。
