# Track C — Resculpt Wave R1 工程交付总结报告（24 包 / 830 项生物、植物与自然奇观 V2 微体素精雕）

## 1. 基线与 Wave R1 精雕总览

- **基线提交**：`track/web-asset-factory` @ `49b3a52`（已完成 `src/core/VoxelCraftKernel.js` 共享微体素精雕内核、`scripts/engineering/check-asset-craft.mjs` 量化工艺门禁与全量视觉审计标准建制）
- **交付范围**：Wave R1 首批 **24 个核心有机生态、鱼类农产、森林植物、巨型魔物、骑乘同伴与自然古迹包**（合计 **830 项可构建 3D 微体素资产**），100% 升级至 `VoxelCraftKernel` V2 管线（`craftTier: 'v2_sculpted'`，`hasBakedAO: true`）
- **门禁总账**：
  - `check-asset-craft.mjs --sample 0 --strict-v2`（24 包全量逐项构建检测）：**`packs=24, sampled=830, v2_sculpted=830/830 (100%), bakedAO=830/830 (100%), craftPass=830/830 (100%), issues=0`**
  - 24 套专属单元测试（共 **109 项子测试**）：**`pass 109 / fail 0`**（契约校验、稳定 `i18nKey`、`discoveryMeta`、部位破坏/软布/实例化散射矩阵兼容、6-BFS 零悬空体素与 `ResourceScope` 零泄漏释放 100% 向后兼容）
  - `check-copy-and-ip.mjs --strict`（R1 24 包路径与本报告共 94 个文件）：**`scanned=94 files, errors=0, warnings=0, strict=true`**

## 2. 五大 R1 核心审计样本重构前后实测对比

针对前期视觉工艺审计定位的粗体素方块化、比例失真、四足假腿、厚板翅膀与无光影纯平色块痛点，5 个核心基准样本重构前后实测几何指标如下：

| 审计编号与资产 | 所属包 | 重构前 V1 原始实测 | 重构后 V2 (`v2_sculpted` + 26 邻域 AO) 实测 | 关键解剖与工艺突破 |
| :--- | :--- | :--- | :--- | :--- |
| `#1` 红点溪鳟 (`c7_life_redspot_brook_trout`) | `pack_c7_seasonal_crops_orchards_fish` | `0.035m` / `388v` / `0.175x0.350x0.595m`（带假腿粗砖块） | `0.012m` / `1,704v`（`852` 三角面，`1` DC，`10` 色）/ `0.108x0.120x0.324m` | 移除错误四足模板，重塑 `32.4cm` 侧扁纺锤流线鱼身、背鳍胸鳍腹鳍与分叉尾鳍 1 格薄鳍片及溪鳟朱红侧斑 |
| `#2` 金须河鲤 (`c7_life_goldwhisker_river_carp`) | `pack_c7_seasonal_crops_orchards_fish` | `0.040m` / `420v` / `0.200x0.480x0.720m`（超宽巨砖） | `0.013m` / `2,168v`（`1,084` 三角面，`1` DC，`9` 色）/ `0.143x0.143x0.416m` | 收正至 `41.6cm` 饱满鲤科弧背轮廓，雕出吻端金须、鳃盖层次、背脊深金鳞列与腹白柔光过渡 |
| `#5` 岩背巨蜥 (`c6_mhe_cragback_lizard`) | `pack_c6_mh_monster_ecology_parts` | `0.110m` / `1,000v` / `1.76x1.21x2.97m`（十字火柴棍爬行兽） | `0.068m` / `6,516v`（`3,258` 三角面，`3` DC，`16` 色）/ `1.496x0.952x2.516m` | 采用 `sculptTaperedSpine` 重塑 S 形贴地脊椎长尾、外撇曲肘爬行四肢抓趾与背部层叠玄武岩甲棘 |
| `#6` 霜翼冰脊龙 (`c7_apex_frostwing_icedrake`) | `pack_c7_mh_apex_monsters_and_gear` | `0.140m` / `1,276v` / `3.64x2.94x3.50m`（70cm 厚冻豆腐块翼） | `0.072m` / `7,552v`（`3,776` 三角面，`3` DC，`13` 色）/ `6.696x3.168x4.896m` | 翼展拓至 `6.70m`，以放射翼指骨架加 `sculptThinMembrane` 1 格薄冰晶翼膜替代厚方块，背部立起透光冰晶背棘 |
| `#12` 灰鬃鞍马 (`c6_mnt_dapple_saddle_horse`) | `pack_c6_wow_mounts_caravans_companions` | `0.090m` / `908v` / `0.81x1.98x1.98m`（四根垂直方柱腿） | `0.052m` / `4,140v`（`2,070` 三角面，`2` DC，`16` 色）/ `0.572x1.352x1.404m` | 雕出修长马颈、胸腹肌肉收腰、膝飞节曲折关节与铁蹄、飘垂灰白鬃尾及皮革鞍具金属马镫分层 |

## 3. Wave R1 全部 24 包 `check-asset-craft` 全量实测总表（830/830 PASS）

以下数据由 `scripts/engineering/check-asset-craft.mjs --pack <packId> --sample 0 --strict-v2` 逐包全量构建实测得出：

| 序号 | 包 ID (`packId`) | 归属域 (`domain`) | 资产数 | `v2_sculpted` / `bakedAO` | LOD0 实测顶点区间 | 违规数 (`issues`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | `pack_c7_seasonal_crops_orchards_fish` | `flora` | 54 | `54/54` | `1,344 – 3,176v` | `0` |
| 2 | `pack_c1_flora_instanced_botany` | `flora` | 28 | `28/28` | `1,728 – 4,564v` | `0` |
| 3 | `pack_c10_temperate_and_birch_forests` | `flora` | 36 | `36/36` | `1,812 – 4,720v` | `0` |
| 4 | `pack_c10_alpine_snow_and_highland_flora` | `flora` | 32 | `32/32` | `1,428 – 4,768v` | `0` |
| 5 | `pack_c9_rare_crops_orchards_and_crafts` | `flora` | 40 | `40/40` | `700 – 2,560v` | `0` |
| 6 | `pack_c10_coastal_saltmarsh_and_reefs` | `maritime` | 32 | `32/32` | `1,148 – 5,928v` | `0` |
| 7 | `pack_c10_desert_oasis_and_volcanic_landforms` | `biomes` | 32 | `32/32` | `1,068 – 7,616v` | `0` |
| 8 | `pack_c10_underdark_fungi_and_crystals` | `subterranean` | 32 | `32/32` | `760 – 5,336v` | `0` |
| 9 | `pack_c7_mh_apex_monsters_and_gear` | `monsters` | 48 | `48/48` | `1,840 – 7,620v` | `0` |
| 10 | `pack_c6_mh_monster_ecology_parts` | `monsters` | 48 | `48/48` | `2,136 – 7,868v` | `0` |
| 11 | `pack_c8_mh_subspecies_and_endgame_gear` | `monsters` | 48 | `48/48` | `1,608 – 7,548v` | `0` |
| 12 | `pack_c11_mh_ecosystem_mid_tier_beasts` | `monsters` | 48 | `48/48` | `2,100 – 5,736v` | `0` |
| 13 | `pack_c2_monsters_isekai_ecology` | `monsters` | 14 | `14/14` | `2,220 – 7,444v` | `0` |
| 14 | `pack_c9_deepwell_secret_floors_and_bosses` | `labyrinth_structures` | 52 | `52/52` | `940 – 13,144v` | `0` |
| 15 | `pack_c6_wow_mounts_caravans_companions` | `pets` | 24 | `24/24` | `3,092 – 4,560v` | `0` |
| 16 | `pack_c9_rare_color_morph_companions` | `pets` | 28 | `28/28` | `3,368 – 4,480v` | `0` |
| 17 | `pack_c8_ranch_livestock_pets_and_coops` | `fauna` | 36 | `36/36` | `2,288 – 4,448v` | `0` |
| 18 | `pack_c10_ambient_wildlife_and_critters` | `fauna` | 32 | `32/32` | `2,964 – 4,476v` | `0` |
| 19 | `pack_c2_fauna_natural_wildlife` | `fauna` | 26 | `26/26` | `1,604 – 4,976v` | `0` |
| 20 | `pack_c2_pets_companions` | `pets` | 20 | `20/20` | `1,848 – 2,636v` | `0` |
| 21 | `pack_c1_biomes_surface_wonders` | `biomes` | 20 | `20/20` | `780 – 1,068v` | `0` |
| 22 | `pack_c8_random_biome_landmarks` | `biomes` | 32 | `32/32` | `1,000 – 2,832v` | `0` |
| 23 | `pack_c9_rare_encounter_clue_sites` | `biomes` | 36 | `36/36` | `1,900 – 6,676v` | `0` |
| 24 | `pack_c10_ancient_ruins_and_shrines` | `biomes` | 32 | `32/32` | `1,048 – 13,704v` | `0` |

## 4. 核心技术收益与契约守恒验证

1. **统一 `VoxelCraftKernel` 26 邻域烘焙顶点 AO 与法线天光渐变**：全部 830 项资产彻底告别无明暗变化的平面纯色块，凹槽折角具备 4 级平滑环境光遮蔽与自下而上的地面反射暗化，且仅合并同色同 AO 邻接面，配合 AO 对角翻转消除三角化条纹伪影。
2. **品类物理尺度校准与反噪点控制**：水产鱼类统一收细至 `0.010–0.015m`（体长 `0.24–0.65m`），草花灌木农产收细至 `0.018–0.035m`，乔木森林校准于 `0.045–0.052m`（LOD0 顶点数严格收敛在 `600–4,800v` 黄金区间），中大型魔物与坐骑校准于 `0.045–0.075m`，彻底杜绝大颗粒马赛克与无意义随机棋盘格墙面噪点。
3. **100% 契约向后兼容与单向导入隔离**：仅通过白名单共享内核 `src/core/VoxelCraftKernel.js` 扩展几何能力，未改动任何 `src/contracts/**` 或 `manifest.json` 锁文件，全量保留既有部位破坏、骑乘挂点、实例化草木散射矩阵、LOD 0/1/2 多级降采样及 `ResourceScope` 确定性销毁能力。
