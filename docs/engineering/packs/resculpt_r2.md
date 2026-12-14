# Track C — Resculpt Wave R2 工程交付总结报告（50 包 / 1,121 项兵械、Route C 软布服饰、美食餐具、舟车、叙事线索与九大政体文化资产 V2 微体素精雕）

## 1. 基线与 Wave R2 精雕总览

- **基线提交**：`track/web-asset-factory` @ `02e86ce`（Wave R1 24 包 / 830 项生物、植物与自然奇观 V2 微体素精雕已合入）
- **交付范围**：Wave R2 覆盖 `weapons_tools`（4 包）、`wardrobe`（7 包）、`furnishings/isekai_slow_life_homestead`（1 包）、`culinary_tableware`（4 包）、`relics_artifacts`（3 包）、`maritime`（2 包）、`quests_factions`（4 包）、`races_classes`（2 包）、`weather_curtains`（2 包）与 `cultures`（21 包，含岁时节庆包与 C3/C4 九大政体双梯队文化主题包），合计严格 **50 个资产包 / 1,121 项注册条目**（其中 **1,089 项可构建 3D 微体素资产** 100% 升级至 `VoxelCraftKernel` V2 精雕与 26 邻域烘焙顶点 AO，另有 32 项纯叙事或区域元数据条目保持契约零回归）
- **门禁总账**：
  - `check-asset-craft.mjs --sample 0 --strict-v2`（50 包全量逐项构建实测）：**`packs=50, sampled=1,089, v2_sculpted=1,089/1,089 (100%), bakedAO=1,089/1,089 (100%), craftPass=1,089/1,089 (100%), issues=0`**
  - 51 套专属单元测试（共 **265 项子测试**）：**`pass 265 / fail 0`**（多态基类契约、Route C 双通道染色与防穿模壳层、单材质 1 DC 美食餐具、挂点单位四元数、6-BFS 零悬空体素、可租铺面与伴宠 0 好感数值泄漏及 `ResourceScope` 确定性销毁 100% 向后兼容）
  - `check-copy-and-ip.mjs --strict`（Wave R2 全部 10 个源码目录共 190 个 JS 模块 + 本报告静态扫描）：**`scanned=190 files, errors=0, warnings=0, strict=true`**

## 2. 四大 R2 核心审计样本重塑前后实测对比

针对前期视觉审计定位的厚木板刀剑、道具比例膨胀失真、餐盘双倍遍历与多材质拆批、以及软布披风实心砖墙化痛点，4 个 R2 核心基准样本重塑前后实测数据对比如下：

| 审计编号与资产 | 所属包 | 重塑前 V1 原始实测 | 重塑后 V2 (`v2_sculpted` + 26 邻域 AO) 实测 | 关键造型与工艺突破 |
| :--- | :--- | :--- | :--- | :--- |
| `#7` 霜角大剑 (`c6_mhg_wep_frosthorn_greatsword`) | `pack_c6_mh_monster_forged_gear` | `0.025m` / `504v` / `2` DC / `0.380x1.400x0.170m`（厚板钝条剑） | `0.016m` / `2,544v`（`1,272` 三角面，`2` DC，`10` 色）/ `0.384x1.392x0.112m` | 接入 `sculptTaperedBlade` 雕出 1 格薄开刃斜锋、内凹冰晶血槽、3D 分叉兽角护手与缠革配重球柄首 |
| `#9` 柳编鱼篓 (`c6_home_willow_fish_creel`) | `pack_c6_isekai_slow_life_homestead` | `0.060m` / `444v` / `2` DC / `0.780x0.900x0.660m`（90cm 洗衣机大木箱） | `0.018m` / `1,992v`（`996` 三角面，`2` DC，`15` 色）/ `0.342x0.378x0.270m` | 物理尺寸回归真实腰挂鱼篓，塑造收窄束颈编织柳条肋、斜跨皮背带、半掀竹盖外露溪鳟尾鳍与软木塞饵罐 |
| `#10` 烟熏鲑鱼盘 (`c6_feast_smoked_salmon_platter`) | `pack_c6_camp_feasts_and_tavern_dishes` | `0.020m` / `1,688v`（双倍遍历冗余，raw `844v`）/ `2` DC / `0.400x0.140x0.200m` | `0.014m` / `2,236v`（`1,118` 三角面，`1` DC）/ `0.392x0.112x0.196m` | 消除子节点重复采样并收敛至单材质 `1` DC 合批，精雕 4 片斜列橙粉脂肪纹鱼柳、酸奶油白瓷小盅、柠檬角与锡餐叉 |
| `#11` 绯绒长披风 (`c7_cloth_cape_crimson_velvet`) | `pack_c7_route_c_soft_cloth_parts` | `0.032m` / `4,552v`（raw `2,276v`）/ `4` DC / `0.608x0.960x0.320m`（32cm 实心厚砖墙） | `0.024m` / `1,540v`（`770` 三角面，`2` DC，顶点数下降 `66.2%`）/ `0.600x0.960x0.144m` | 前后厚度缩减 `55%`，以 `sculptThinMembrane` 1 格薄片构筑放射垂坠衣褶、暗影内衬与金丝滚边领扣 |

## 3. Wave R2 全部 50 包 `check-asset-craft` 全量实测总表（1,089/1,089 PASS）

以下数据由 `scripts/engineering/check-asset-craft.mjs --pack <packId> --sample 0 --strict-v2` 对 Wave R2 全部 50 包逐项构建实测得出：

| 序号 | 包 ID (`packId`) | 归属域 (`domain`) | 注册条目 | `v2_sculpted` / `sampled` | LOD0 实测顶点区间 | 违规数 (`issues`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | `pack_c6_mh_monster_forged_gear` | `weapons_tools` | 32 | `32/32` | `1,612 – 2,600v` | `0` |
| 2 | `pack_c11_mh_mid_tier_forged_arsenal` | `weapons_tools` | 32 | `32/32` | `1,196 – 2,600v` | `0` |
| 3 | `pack_c9_signature_provenance_weapons` | `weapons_tools` | 36 | `36/36` | `1,176 – 2,464v` | `0` |
| 4 | `pack_c2_weapons_tools_instruments` | `weapons_tools` | 30 | `30/30` | `1,124 – 2,408v` | `0` |
| 5 | `pack_c7_route_c_soft_cloth_parts` | `wardrobe` | 32 | `32/32` | `844 – 2,088v` | `0` |
| 6 | `pack_c6_route_c_cloaks_hair_expressions` | `wardrobe` | 36 | `36/36` | `600 – 2,052v` | `0` |
| 7 | `pack_c9_signature_relics_and_garments` | `wardrobe` | 32 | `32/32` | `988 – 2,296v` | `0` |
| 8 | `pack_c7_legacy_wardrobe_zone_meta` | `wardrobe` | 24 | `20/20` | `1,640 – 2,360v` | `0` |
| 9 | `pack_c2_wardrobe_fashion_dyes` | `wardrobe` | 35 | `35/35` | `988 – 2,384v` | `0` |
| 10 | `pack_c11_17race_civilian_wardrobe_a` | `wardrobe` | 36 | `36/36` | `936 – 2,300v` | `0` |
| 11 | `pack_c11_17race_civilian_wardrobe_b` | `wardrobe` | 36 | `36/36` | `744 – 1,752v` | `0` |
| 12 | `pack_c6_isekai_slow_life_homestead` | `furnishings` | 36 | `36/36` | `1,508 – 4,132v` | `0` |
| 13 | `pack_c6_camp_feasts_and_tavern_dishes` | `culinary_tableware` | 32 | `32/32` | `1,328 – 2,372v` | `0` |
| 14 | `pack_c7_tavern_feasts_brewing_crafts` | `culinary_tableware` | 32 | `32/32` | `1,108 – 2,372v` | `0` |
| 15 | `pack_c11_tavern_banquets_and_regional_snacks` | `culinary_tableware` | 36 | `36/36` | `1,324 – 2,272v` | `0` |
| 16 | `pack_c2_culinary_tableware_feasts` | `culinary_tableware` | 26 | `26/26` | `1,212 – 2,172v` | `0` |
| 17 | `pack_c8_artisan_crafts_music_and_alchemy` | `relics_artifacts` | 32 | `32/32` | `932 – 2,456v` | `0` |
| 18 | `pack_c11_music_arts_and_collectibles` | `relics_artifacts` | 36 | `36/36` | `832 – 2,572v` | `0` |
| 19 | `pack_c2_relics_artifacts_curios` | `relics_artifacts` | 21 | `21/21` | `904 – 2,592v` | `0` |
| 20 | `pack_c11_carriages_ships_and_airships` | `maritime` | 28 | `28/28` | `1,648 – 5,912v` | `0` |
| 21 | `pack_c2_maritime_vessels_islands` | `maritime` | 14 | `14/14` | `2,128 – 5,956v` | `0` |
| 22 | `pack_c6_random_encounters_and_copy_audit` | `quests_factions` | 32 | `16/16` | `1,028 – 2,676v` | `0` |
| 23 | `pack_c11_living_world_story_props_and_clues` | `quests_factions` | 36 | `36/36` | `896 – 2,412v` | `0` |
| 24 | `pack_c8_guild_commissions_and_chronicles` | `quests_factions` | 24 | `12/12` | `1,172 – 2,444v` | `0` |
| 25 | `pack_c2_quests_factions_contracts` | `quests_factions` | 25 | `25/25` | `2,044 – 2,568v` | `0` |
| 26 | `pack_c2_races_classes_builds` | `races_classes` | 29 | `29/29` | `2,012 – 2,820v` | `0` |
| 27 | `pack_c7_race_facial_expressions` | `races_classes` | 17 | `17/17` | `1,744 – 2,220v` | `0` |
| 28 | `pack_c1_weather_curtains_volumetric` | `weather_curtains` | 16 | `16/16` | `712 – 1,440v` | `0` |
| 29 | `pack_c7_water_cascade_weather_recipes` | `weather_curtains` | 24 | `24/24` | `740 – 1,484v` | `0` |
| 30 | `pack_c8_seasonal_festivals_and_fairs` | `cultures` | 24 | `24/24` | `1,916 – 4,140v` | `0` |
| 31 | `pack_c3_culture_kingdom_morningstar` | `cultures` | 12 | `12/12` | `940 – 13,348v` | `0` |
| 32 | `pack_c3_culture_commonwealth_copperanvil` | `cultures` | 12 | `12/12` | `1,408 – 13,248v` | `0` |
| 33 | `pack_c3_culture_concord_emerald_bough` | `cultures` | 12 | `12/12` | `1,028 – 11,892v` | `0` |
| 34 | `pack_c3_culture_marches_ironthorn` | `cultures` | 12 | `12/12` | `1,708 – 14,752v` | `0` |
| 35 | `pack_c3_culture_steppe_nomad_khanate` | `cultures` | 12 | `12/12` | `1,176 – 15,284v` | `0` |
| 36 | `pack_c3_culture_greyharbor_south` | `cultures` | 12 | `12/12` | `864 – 13,416v` | `0` |
| 37 | `pack_c3_culture_astral_monastic_order` | `cultures` | 12 | `12/12` | `1,132 – 13,448v` | `0` |
| 38 | `pack_c3_culture_mistfen_apothecary_coven` | `cultures` | 12 | `12/12` | `804 – 13,408v` | `0` |
| 39 | `pack_c3_culture_clockwork_relic_expedition` | `cultures` | 12 | `12/12` | `1,140 – 11,828v` | `0` |
| 40 | `pack_c3_culture_pelagic_eight_isles` | `cultures` | 12 | `12/12` | `1,064 – 12,552v` | `0` |
| 41 | `pack_c4_culture_morningstar_harvest_tourney` | `cultures` | 12 | `12/12` | `1,248 – 10,924v` | `0` |
| 42 | `pack_c4_culture_copperanvil_deepforge_railworks` | `cultures` | 12 | `12/12` | `780 – 12,488v` | `0` |
| 43 | `pack_c4_culture_emerald_bough_starlight_sanctum` | `cultures` | 12 | `12/12` | `956 – 12,084v` | `0` |
| 44 | `pack_c4_culture_ironthorn_frostpass_garrison` | `cultures` | 12 | `12/12` | `1,228 – 15,144v` | `0` |
| 45 | `pack_c4_culture_steppe_naadam_caravan_bazaar` | `cultures` | 12 | `12/12` | `1,212 – 16,628v` | `0` |
| 46 | `pack_c4_culture_greyharbor_shipyard_admiralty` | `cultures` | 12 | `12/12` | `1,504 – 13,436v` | `0` |
| 47 | `pack_c4_culture_astral_order_scriptorium_sanctuary` | `cultures` | 12 | `12/12` | `1,344 – 12,624v` | `0` |
| 48 | `pack_c4_culture_mistfen_spore_alchemists_market` | `cultures` | 12 | `12/12` | `1,248 – 12,768v` | `0` |
| 49 | `pack_c4_culture_clockwork_grand_orrery_foundry` | `cultures` | 12 | `12/12` | `1,104 – 10,588v` | `0` |
| 50 | `pack_c4_culture_pelagic_coral_sanctuary_regatta` | `cultures` | 12 | `12/12` | `720 – 9,856v` | `0` |

## 4. 核心工艺突破与跨系统契约守恒

1. **兵械开刃、薄片服饰与单批次美食合批**：全部近战兵械与工具统一收细至 `0.012–0.025m`，通过 `sculptTaperedBlade` 实现 1 格薄开刃锋面与立体血槽护手；Route C 披风、裙摆与帷幔收细至 `0.018–0.030m` 的 1 格薄片褶皱壳层，彻底消除厚砖块感并降低冗余顶点数；全量菜肴餐具严格收敛至单材质 `1` DC 与 `0.012–0.018m` 餐盘器皿尺度。
2. **九大政体 20 套文化主题包跨品类同构升级**：C3/C4 全部 20 套政体文化包内的文化地标与可租工坊统一升级至 `0.09–0.125m` 粒度、`sculptPitchedGableRoof` 悬挑坡顶或阶梯肋拱穹顶、`sculptRecessedWindow` 2 体素内凹发光木棂窗、净宽 `>= 1.6m` 门洞与 `<= -2.0m` 防浮空沉降裙边，彻底根除平面墙体随机棋盘格杂色噪点。
3. **100% 契约与内存生命周期守恒**：所有升级严格限制在各资产包内部模块与白名单共享内核 `src/core/VoxelCraftKernel.js`，未触碰 `src/contracts/**` 或 `src/content/packs/manifest.json`，全面保持 26 个多态基类注册路由、稳定 `i18nKey`、LOD 0/1/2 降采样与 `ResourceScope` 零泄漏释放语义。
