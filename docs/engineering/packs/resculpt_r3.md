# Track C — Resculpt Wave R3 工程交付总结报告（15 包 / 444 项室内陈设、商铺工坊、深井迷宫地层与城乡街景农田 V2 微体素精雕）

## 1. 基线与 Wave R3 精雕总览

- **基线提交**：`track/web-asset-factory` @ `44bcdfa`（Wave R1 24 包 / 830 项有机生态与 Wave R2 50 包 / 1,121 项兵械服饰美食文化资产 V2 微体素精雕已合入）
- **交付范围**：Wave R3 覆盖 `furnishings`（3 包：室内基础家具与组合陈设、主城公共展品与生活设施、城市街灯招牌与路面小品）、`premises`（3 包：18 业态可租商铺蓝图、公会内室与特色店堂、工匠作坊与传动器械）、`labyrinth_structures`（5 包：迷宫楼层与以太共鸣晶簇、深井生态群落与原住聚落、地下飞地建筑群、首领决战回廊与遗物机关、深井陷阱谜题与前哨营地）、`subterranean`（1 包：六大地下岩层与矿脉奇观）、`settlement_layouts`（2 包：官道桥梁水渠驿站网、城镇广场与市井早市后巷）及 `buildings_rural`（1 包：田园稻浪菜畦与牧场干砌矮墙围栏），合计严格 **15 个资产包 / 444 项注册条目**（其中 **400 项可构建 3D 微体素资产** 100% 升级至 `VoxelCraftKernel` V2 精雕与 26 邻域烘焙顶点 AO，另有 44 项深井原住民日程与首领机制纯数据条目保持契约零回归）
- **门禁总账**：
  - `check-asset-craft.mjs --sample 0 --strict-v2`（15 包全量逐项构建实测）：**`packs=15, sampled=400, v2_sculpted=400/400 (100%), bakedAO=400/400 (100%), craftPass=400/400 (100%), issues=0`**
  - 15 套专属单元测试（共 **78 项子测试**）：**`pass 78 / fail 0`**（多态基类契约、稳定 `i18nKey`、`discoveryMeta`、交互挂点单位四元数、门洞净宽与无阻挡碰撞盒、6-BFS 零悬空体素及 `ResourceScope` 确定性销毁 100% 向后兼容）
  - `check-copy-and-ip.mjs --strict`（Wave R3 全部 67 个源码模块 + 本报告共 68 个文件静态扫描）：**`scanned=68 files, errors=0, warnings=0, strict=true`**

## 2. Wave R3 审计焦点样本重塑前后实测对比

针对前期视觉工艺审计定位的家具光板桌面、粗颗粒条块失真、缺少横档斜撑与五金拉手结构细节以及无环境光遮蔽纯平色块痛点，焦点样本 `#8` 重塑前后实测几何指标如下：

| 审计编号与资产 | 所属包 | 重塑前 V1 原始实测 | 重塑后 V2 (`v2_sculpted` + 26 邻域 AO) 实测 | 关键结构与工艺突破 |
| :--- | :--- | :--- | :--- | :--- |
| `#8` 橡木算盘账房掌柜台 (`c1_furn_oak_abacus_shop_counter`) | `pack_c1_furnishings_interior_fixtures` | `0.060m` / `992v` (`496t`) / `2` DC / `2.160x1.200x0.720m`（算盘仅 3 根白条无算珠、桌面平板块） | `0.030m` / `4,468v`（`2,234t`，`2` DC，`16` 色）/ `2.160x1.200x0.720m` | 体素粒度收细一倍至 `3.0cm`，精雕逐珠黄铜算盘、双悬盘黄铜商行天平配砝码银锭、摊开牛皮总账墨迹行与火漆印章，并补齐全包家具桌腿横档三角斜撑与 3D 黄铜抽屉拉手 |

## 3. Wave R3 全部 15 包 `check-asset-craft` 全量实测总表（400/400 PASS）

以下数据由 `scripts/engineering/check-asset-craft.mjs --pack <packId> --sample 0 --strict-v2` 对 Wave R3 全部 15 包逐项构建实测得出：

| 序号 | 包 ID (`packId`) | 归属域 (`domain`) | 注册条目 | `v2_sculpted` / `sampled` | `voxelSizeMeters` 范围 | LOD0 实测顶点区间 | 违规数 (`issues`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | `pack_c1_furnishings_interior_fixtures` | `furnishings` | 34 | `34/34` | `0.030m` | `1,776 - 4,500v` | `0` |
| 2 | `pack_c9_hub_social_exhibits_and_life` | `furnishings` | 32 | `32/32` | `0.028 - 0.040m` | `1,980 - 4,480v` | `0` |
| 3 | `pack_c10_urban_streets_lanterns_and_clutter` | `furnishings` | 36 | `36/36` | `0.016 - 0.040m` | `1,288 - 4,428v` | `0` |
| 4 | `pack_c1_premises_leasable_blueprints` | `premises` | 18 | `18/18` | `0.015 - 0.125m` | `4,160 - 17,092v` | `0` |
| 5 | `pack_c8_interior_shops_and_guild_rooms` | `premises` | 28 | `28/28` | `0.040 - 0.125m` | `1,928 - 16,216v` | `0` |
| 6 | `pack_c11_artisan_workshops_and_machines` | `premises` | 32 | `32/32` | `0.032 - 0.125m` | `2,440 - 16,084v` | `0` |
| 7 | `pack_c6_labyrinth_floors_and_ff_crystals` | `labyrinth_structures` | 28 | `28/28` | `0.025 - 0.100m` | `940 - 8,552v` | `0` |
| 8 | `pack_c7_deepwell_biomes_and_living_npcs` | `labyrinth_structures` | 48 | `24/24` | `0.032 - 0.100m` | `1,660 - 11,708v` | `0` |
| 9 | `pack_c1_labyrinth_structures_enclaves` | `labyrinth_structures` | 12 | `12/12` | `0.100 - 0.110m` | `11,952 - 15,268v` | `0` |
| 10 | `pack_c8_deepwell_boss_arenas_and_relics` | `labyrinth_structures` | 40 | `20/20` | `0.030 - 0.100m` | `1,792 - 4,892v` | `0` |
| 11 | `pack_c11_deepwell_traps_puzzles_and_camps` | `labyrinth_structures` | 32 | `32/32` | `0.032 - 0.100m` | `1,384 - 8,736v` | `0` |
| 12 | `pack_c1_subterranean_six_strata` | `subterranean` | 12 | `12/12` | `0.034m` | `1,448 - 5,996v` | `0` |
| 13 | `pack_c10_roads_bridges_and_waystations` | `settlement_layouts` | 32 | `32/32` | `0.055 - 0.1125m` | `2,420 - 9,320v` | `0` |
| 14 | `pack_c10_farmlands_pastures_and_fences` | `buildings_rural` | 32 | `32/32` | `0.050 - 0.125m` | `2,428 - 17,232v` | `0` |
| 15 | `pack_c8_living_town_streets_and_squares` | `settlement_layouts` | 28 | `28/28` | `0.018 - 0.100m` | `2,520 - 10,624v` | `0` |

## 4. 关键技术收益与契约守恒总结

1. **家具陈设与工坊机械高辨识度细化**：全量室内家具与市井街灯陈设统一收细至 `0.016 - 0.040m`，系统性补齐桌椅横枨、斜向角撑、抽屉凸出面板与锻铁黄铜拉手，商铺与工匠机具补齐齿轮啮合齿圈、风箱连杆、水车叶片与发光炉膛内衬，结合 26 邻域顶点 AO 形成扎实落地的接触暗影。
2. **地下深井迷宫与六大岩层体块重构**：消除旧版地下飞地与岩层切面的大颗粒水平平板堆叠和随机棋盘格杂色噪点，以定向岩层节理、阶梯券拱支柱、多棱共鸣晶簇发光内核及清晰的机械陷阱咬合轮廓重塑地下可探索空间，全部大型飞地与首领回廊顶点数严格收敛在 `18,000v` 高效预算红线以内。
3. **城乡道路桥梁、农田围栏与市井烟火街景贯通**：32 套道路桥梁驿站、32 套农田菜畦牧栏与 28 套城镇广场早市后巷全面切换至零噪点 V2 管线，完整呈现券拱楔石、风雨廊桥挑檐瓦顶、双车辙青石官道、镜面水田青秧、人字竹棚架、干砌毛石压顶矮墙、四叶帆布提水风车与石拱过街骑楼，建筑类地标 100% 具备 `-2.25m ~ -2.50m` 防浮空沉降裙边与无阻挡可通行门洞。
4. **零冗余缓冲区遍历与 100% 契约向后兼容**：统一以 `VoxelCraftKernel` 单一几何缓冲区与网格子节点输出，彻底消除早期查看器双倍顶点采样隐患；未改动任何外部契约锁文件，100% 保持多态基类注册路由、`InteractionSocket` 挂点、碰撞盒与 `ResourceScope` 零句柄泄漏释放语义。
