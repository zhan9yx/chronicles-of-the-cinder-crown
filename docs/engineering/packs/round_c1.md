# Track C - Round C1 微体素资产工厂交付清单

- 分支：`track/web-asset-factory`
- 轮次：**Round C1（世界自然生态与建筑空间微体素资产库 — 10 Carbon Subagents 并行）**
- 注册包数：**10 个独立懒加载资产包（`LazyAssetPack`）**
- 本轮新增资产条目总数：**140 项**（全局唯一 `asset.id` 与离线正交图集配方 `iconRecipe.recipeId`）
- 契约与卫生审计：`0` Unicode Emoji、`0` 带空格中圆点、`0` 光滑几何原语（100% 阶梯贪心微体素网格）、`0` 顶层 Three.js 实例化、`0` 跨轨越权写入。

## 10 大领域包明细

| 序号 | Domain | Pack ID | 条目数 | 继承多态基类 | 关键几何与物理特性 |
| --- | --- | --- | ---: | --- | --- |
| 1 | `biomes` | `pack_c1_biomes_surface_wonders` | 12 | `BiomeAndLandformBase` | 九大政体地表地貌奇观、确定性高程采样、三级单调减面 LOD |
| 2 | `flora` | `pack_c1_flora_instanced_botany` | 16 | `BiomeAndLandformBase` | 四季乔木/花卉/荧光菌簇/矿晶簇/农作物，单 DrawCall 实例化 |
| 3 | `subterranean` | `pack_c1_subterranean_six_strata` | 12 | `SubterraneanStratumBiomeBase` | 地下 1-6 层连续高度场、钙华暗河、巨蕈林、冰蓄水层与熔岩裂谷 |
| 4 | `buildings_rural` | `pack_c1_buildings_rural_massing` | 12 | `ArchitecturalMassingAndDecayBase` | 6 种非方盒复合体量 x 4 级贫富战损风化、`-2.4m` 裙基、6-BFS 零悬空 |
| 5 | `buildings_civic` | `pack_c1_buildings_civic_landmarks` | 12 | `ArchitecturalBuildingBase`, `ArchitecturalComplexBase`, `ArchitecturalMassingAndDecayBase` | 拍卖行/绸缎庄/大酒楼/船坞/炼金塔/行会总堂/圣殿，`doorClearWidthM >= 1.5m` |
| 6 | `labyrinth_structures` | `pack_c1_labyrinth_structures_enclaves` | 12 | `LabyrinthInhabitedStructureBase`, `SubterraneanSparseEnclaveBase` | 8 座 `-2.4m` 裙基迷宫栖居屋（含炊烟/遗留手记）+ 4 大地底势力稀疏聚落（`>=285m` 间距，`<=0.23x` 密度） |
| 7 | `furnishings` | `pack_c1_furnishings_interior_fixtures` | 16 | `PlaceableInteriorFurnishingBase` | 完整覆盖 10 大室内家具槽位，100% 配备 `InteractionSocket` 与 90 度旋转碰撞校验 |
| 8 | `premises` | `pack_c1_premises_leasable_blueprints` | 12 | `LeasablePremisesArchetypeBase` | 完整覆盖 8 类可租物业（周租 `28-148 GP`），可剖切屋顶与零好感数值暴露 |
| 9 | `settlement_layouts` | `pack_c1_settlement_layouts_landmarks` | 20 | `PolityNationArchetype`, `SettlementLayoutPlannerBase`, `ArchitecturalBuildingBase` | 九大政体立体纹章柱 + 5 类 180 组零重叠聚落规划器 + 6 座拱桥/栈桥/灯塔/瓮城门地标 |
| 10 | `weather_curtains` | `pack_c1_weather_curtains_volumetric` | 16 | `VolumetricWeatherCurtainProfileBase` | 12 标准天气态 + 4 地域/地底奇观粒子幕帘，顶面法线积雪/积灰/水洼区分 |
